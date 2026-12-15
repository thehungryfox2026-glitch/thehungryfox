package uk.co.thehungryfox.kitchen;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Rect;
import android.graphics.Typeface;
import java.io.IOException;
import java.io.InputStream;
import java.text.NumberFormat;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

final class WebsiteReceipt {
    private static final int WIDTH = Receipt.WIDTH;
    private static final int MARGIN = 6;
    private static final int LOGO_HEIGHT = 60;
    private static final int DETAILS = 23;
    private static final int OPTIONS = 25;
    private static final int ITEM = 29;
    private static final int TOTAL = 34;
    private static final Pattern OPTION_PRICE = Pattern.compile(" [—–-] £[0-9]+(?:\\.[0-9]{2})?(?: included| add-on)?$");
    private static final Pattern OFFER = Pattern.compile("^@offer (20|25) ([0-9]+)\\n");
    private final Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final List<Line> lines = new ArrayList<>();

    static List<byte[]> render(InputStream logo, JSONObject order) throws IOException, JSONException {
        WebsiteReceipt receipt = new WebsiteReceipt();
        receipt.compose(order);
        return receipt.raster(BitmapFactory.decodeStream(logo));
    }

    static JSONObject testOrder(long number) throws JSONException {
        JSONObject bundle = new JSONObject()
            .put("product_name", "Crispy Chicken Burger Bundle")
            .put("quantity", 2)
            .put("unit_price_pence", 1000)
            .put("options", "@offer 20 1250\nWings or Tenders: 3 Wings — £0.00 included"
                + "\nWings Type: Baked — £0.00 included"
                + "\nFries Seasoning: Cajun Dust — £0.00 included"
                + "\nDip 1: Garlic Mayo — £0.00 included\nDrink 1: Red Bull — £1.00 add-on");
        return new JSONObject().put("order_reference", Receipt.reference(number))
            .put("customer_name", "Test customer").put("customer_phone", "07700 900123")
            .put("delivery_address", "12 Example Road\nGrays").put("postcode", "RM17 6QJ")
            .put("delivery_pence", 199).put("total_pence", 2199)
            .put("items", new JSONArray().put(bundle));
    }

    private void compose(JSONObject order) throws JSONException {
        regular("THE HUNGRY FOX", 25);
        regular("Order #" + order.getString("order_reference"), 27);
        regular(order.optString("created_at"), DETAILS);
        regular(order.optString("customer_name"), DETAILS);
        line("", order.optString("customer_phone"), "", 29);
        String address = order.optString("delivery_address");
        String postcode = order.optString("postcode");
        if (!postcode.isEmpty() && !address.toUpperCase(Locale.ROOT).contains(postcode.toUpperCase(Locale.ROOT))) {
            address += "\n" + postcode;
        }
        line("", address, "", 29);
        if (!order.optString("notes").isEmpty()) regular("Notes: " + order.optString("notes"), OPTIONS);
        regular("ITEMS", DETAILS);
        JSONArray items = order.getJSONArray("items");
        long subtotal = 0;
        long fullSubtotal = 0;
        String offerPercent = "";
        for (int index = 0; index < items.length(); index++) {
            JSONObject item = items.getJSONObject(index);
            int quantity = item.getInt("quantity");
            long unit = item.getLong("unit_price_pence");
            subtotal += quantity * unit;
            String options = item.optString("options");
            Matcher offer = OFFER.matcher(options);
            if (offer.find()) {
                if (offerPercent.isEmpty()) offerPercent = offer.group(1);
                unit = Long.parseLong(offer.group(2));
                options = options.substring(offer.end());
            }
            long price = quantity * unit;
            fullSubtotal += price;
            line(quantity + " × ", item.getString("product_name"), "", ITEM);
            regular(money(price), DETAILS);
            for (String option : options.split("\\n|, (?=[^,:]+: )")) {
                String text = option.trim();
                int separator = text.indexOf(": ");
                int valueStart = separator < 0 ? 0 : separator + 2;
                Matcher priceSuffix = OPTION_PRICE.matcher(text);
                int valueEnd = priceSuffix.find() ? priceSuffix.start() : text.length();
                line(text.substring(0, Math.min(valueStart, valueEnd)),
                    text.substring(Math.min(valueStart, valueEnd), valueEnd), text.substring(valueEnd), OPTIONS);
            }
        }
        long adjustment = order.getLong("delivery_pence");
        long total = order.getLong("total_pence");
        long fee = fullSubtotal > 0 && fullSubtotal < 1500 && adjustment >= 400 ? 400 : 0;
        long websiteDiscount = fullSubtotal - subtotal;
        long otherAdjustment = total - subtotal - adjustment;
        regular("PAYMENT SUMMARY", DETAILS);
        if (!offerPercent.isEmpty() && websiteDiscount > 0) {
            regular("Items before discount: " + money(fullSubtotal), DETAILS);
            regular("Website discount (" + offerPercent + "%): -" + money(websiteDiscount), DETAILS);
        }
        regular("Items subtotal: " + money(subtotal), DETAILS);
        regular("Delivery: " + money(adjustment - fee), DETAILS);
        if (fee > 0) regular("Small-order fee: " + money(fee), DETAILS);
        if (otherAdjustment < 0) regular("Discount: -" + money(-otherAdjustment), DETAILS);
        if (otherAdjustment > 0) regular("Other adjustment: +" + money(otherAdjustment), DETAILS);
        line("TOTAL PAID  ", money(total), "", TOTAL);
        regular("Leave us a Google review!", DETAILS);
    }

    private static String money(long pence) {
        return NumberFormat.getCurrencyInstance(Locale.UK).format(pence / 100.0);
    }

    private void regular(String text, int size) {
        line(text, "", "", size);
    }

    private void line(String label, String value, String suffix, int size) {
        String combined = label + value + suffix;
        int emphasisStart = label.length();
        int emphasisEnd = emphasisStart + value.length();
        for (int start = 0; start < combined.length();) {
            int end = start;
            int lastSpace = -1;
            float width = 0;
            while (end < combined.length() && combined.charAt(end) != '\n') {
                int next = end + Character.charCount(combined.codePointAt(end));
                style(size, end >= emphasisStart && end < emphasisEnd);
                width += paint.measureText(combined.substring(end, next));
                if (width > WIDTH - 2 * MARGIN && end > start) {
                    if (lastSpace > start) end = lastSpace;
                    break;
                }
                if (Character.isWhitespace(combined.charAt(end))) lastSpace = end;
                end = next;
            }
            if (end > start) {
                int boldStart = Math.max(start, Math.min(end, emphasisStart));
                int boldEnd = Math.max(boldStart, Math.min(end, emphasisEnd));
                lines.add(new Line(combined.substring(start, boldStart),
                    combined.substring(boldStart, boldEnd), combined.substring(boldEnd, end), size));
            }
            start = end;
            while (start < combined.length() && Character.isWhitespace(combined.charAt(start))) start++;
        }
    }

    private void style(int size, boolean bold) {
        paint.setColor(Color.BLACK);
        paint.setTextSize(size);
        paint.setTypeface(bold ? Typeface.DEFAULT_BOLD : Typeface.DEFAULT);
        paint.setStyle(Paint.Style.FILL_AND_STROKE);
        paint.setStrokeWidth(bold ? 0.55f : 0.8f);
    }

    private List<byte[]> raster(Bitmap logo) throws IOException {
        int height = LOGO_HEIGHT + 8;
        for (Line line : lines) height += line.size + 5;
        if (height > 25_000) throw new IOException("Receipt is too large. Print it from the browser dashboard.");
        Bitmap image = Bitmap.createBitmap(WIDTH, height, Bitmap.Config.ARGB_8888);
        try {
            Canvas canvas = new Canvas(image);
            canvas.drawColor(Color.WHITE);
            if (logo != null) {
                int logoLeft = (WIDTH - LOGO_HEIGHT) / 2;
                canvas.drawBitmap(logo, null, new Rect(logoLeft, 0, logoLeft + LOGO_HEIGHT, LOGO_HEIGHT), paint);
            }
            int y = LOGO_HEIGHT;
            for (Line line : lines) {
                y += line.size;
                style(line.size, false);
                canvas.drawText(line.label, MARGIN, y, paint);
                float valueX = MARGIN + paint.measureText(line.label);
                style(line.size, true);
                canvas.drawText(line.value, valueX, y, paint);
                float suffixX = valueX + paint.measureText(line.value);
                style(line.size, false);
                canvas.drawText(line.suffix, suffixX, y, paint);
                y += 5;
            }
            byte[] pixels = new byte[WIDTH / 8 * height];
            int[] row = new int[WIDTH];
            for (int iy = 0; iy < height; iy++) {
                image.getPixels(row, 0, WIDTH, 0, iy, WIDTH, 1);
                int blackThreshold = iy < LOGO_HEIGHT ? 145 : 192;
                for (int x = 0; x < WIDTH; x++) {
                    int luminance = (299 * Color.red(row[x]) + 587 * Color.green(row[x])
                        + 114 * Color.blue(row[x])) / 1000;
                    if (luminance < blackThreshold) pixels[iy * (WIDTH / 8) + x / 8] |= (byte) (128 >>> (x % 8));
                }
            }
            return Receipt.bands(pixels, height);
        } finally {
            image.recycle();
            if (logo != null) logo.recycle();
        }
    }

    private static final class Line {
        final String label;
        final String value;
        final String suffix;
        final int size;
        Line(String label, String value, String suffix, int size) {
            this.label = label;
            this.value = value;
            this.suffix = suffix;
            this.size = size;
        }
    }
}
