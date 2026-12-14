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
    private static final int LOGO_HEIGHT = 83;
    private static final Pattern OFFER = Pattern.compile("^@offer (20|25) ([0-9]+)\\n");
    private final Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final List<Line> lines = new ArrayList<>();

    static List<byte[]> render(InputStream logo, JSONObject order) throws IOException, JSONException {
        WebsiteReceipt receipt = new WebsiteReceipt();
        receipt.compose(order);
        return receipt.raster(BitmapFactory.decodeStream(logo));
    }

    private void compose(JSONObject order) throws JSONException {
        line("THE HUNGRY FOX", "", 23, true);
        line("Order #" + order.getString("order_reference"), "", 23, false);
        line(order.optString("created_at"), "", 17, false);
        line(order.optString("customer_name"), "", 19, false);
        line(order.optString("customer_phone"), "", 22, true);
        String address = order.optString("delivery_address");
        String postcode = order.optString("postcode");
        if (!postcode.isEmpty() && !address.toUpperCase(Locale.ROOT).contains(postcode.toUpperCase(Locale.ROOT))) {
            address += "\n" + postcode;
        }
        line(address, "", 22, true);
        if (!order.optString("notes").isEmpty()) line("Notes: ", order.optString("notes"), 19, false);
        line("ITEMS", "", 16, false);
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
            line(quantity + " × " + item.getString("product_name"), "", 23, true);
            line(money(price), "", 19, false);
            for (String option : options.split("\\n|, (?=[^,:]+: )")) {
                int separator = option.indexOf(": ");
                if (separator >= 0) {
                    line(option.substring(0, separator + 2), option.substring(separator + 2), 19, false);
                } else {
                    line("", option.trim(), 19, false);
                }
            }
        }
        long adjustment = order.getLong("delivery_pence");
        long total = order.getLong("total_pence");
        long fee = fullSubtotal > 0 && fullSubtotal < 1500 && adjustment >= 400 ? 400 : 0;
        long websiteDiscount = fullSubtotal - subtotal;
        long otherAdjustment = total - subtotal - adjustment;
        line("PAYMENT SUMMARY", "", 16, false);
        if (!offerPercent.isEmpty() && websiteDiscount > 0) {
            line("Items before discount: " + money(fullSubtotal), "", 18, false);
            line("Website discount (" + offerPercent + "%): -" + money(websiteDiscount), "", 18, false);
        }
        line("Items subtotal: " + money(subtotal), "", 18, false);
        line("Delivery: " + money(adjustment - fee), "", 18, false);
        if (fee > 0) line("Small-order fee: " + money(fee), "", 18, false);
        if (otherAdjustment < 0) line("Discount: -" + money(-otherAdjustment), "", 18, false);
        if (otherAdjustment > 0) line("Other adjustment: +" + money(otherAdjustment), "", 18, false);
        line("TOTAL PAID: ", money(total), 25, false);
        line("Leave us a Google review!", "", 16, false);
    }

    private static String money(long pence) {
        return NumberFormat.getCurrencyInstance(Locale.UK).format(pence / 100.0);
    }

    private void line(String label, String value, int size, boolean bold) {
        if (label.isEmpty() && value.isEmpty()) return;
        String combined = label + value;
        for (int start = 0; start < combined.length();) {
            int end = start;
            int lastSpace = -1;
            float width = 0;
            while (end < combined.length() && combined.charAt(end) != '\n') {
                int next = end + Character.charCount(combined.codePointAt(end));
                style(size, bold || end >= label.length());
                width += paint.measureText(combined.substring(end, next));
                if (width > WIDTH - 2 * MARGIN && end > start) {
                    if (lastSpace > start) end = lastSpace;
                    break;
                }
                if (Character.isWhitespace(combined.charAt(end))) lastSpace = end;
                end = next;
            }
            if (end > start) {
                int split = Math.max(start, Math.min(end, label.length()));
                lines.add(new Line(combined.substring(start, split),
                    combined.substring(split, end), size, bold));
            }
            start = end;
            while (start < combined.length() && Character.isWhitespace(combined.charAt(start))) start++;
        }
    }

    private void style(int size, boolean bold) {
        paint.setColor(Color.BLACK);
        paint.setTextSize(size);
        paint.setTypeface(bold ? Typeface.DEFAULT_BOLD : Typeface.DEFAULT);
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
                style(line.size, line.bold);
                canvas.drawText(line.label, MARGIN, y, paint);
                float valueX = MARGIN + paint.measureText(line.label);
                style(line.size, true);
                canvas.drawText(line.value, valueX, y, paint);
                y += 5;
            }
            byte[] pixels = new byte[WIDTH / 8 * height];
            int[] row = new int[WIDTH];
            for (int iy = 0; iy < height; iy++) {
                image.getPixels(row, 0, WIDTH, 0, iy, WIDTH, 1);
                for (int x = 0; x < WIDTH; x++) {
                    int luminance = (299 * Color.red(row[x]) + 587 * Color.green(row[x])
                        + 114 * Color.blue(row[x])) / 1000;
                    if (luminance < 155) pixels[iy * (WIDTH / 8) + x / 8] |= (byte) (128 >>> (x % 8));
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
        final int size;
        final boolean bold;
        Line(String label, String value, int size, boolean bold) {
            this.label = label;
            this.value = value;
            this.size = size;
            this.bold = bold;
        }
    }
}
