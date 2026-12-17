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
    private static final int WIDTH = Receipt.WIDTH, MARGIN = 9, LOGO = 144, TOP = 48;
    private static final Pattern OFFER = Pattern.compile("^@offer (20|25) ([0-9]+)\\n");
    private static final Pattern INCLUDED = Pattern.compile("\\s*[—–-]\\s*£0\\.00\\s+included\\s*$", Pattern.CASE_INSENSITIVE);
    private static final Pattern PAID = Pattern.compile("\\s*[—–-]\\s*(£[0-9]+\\.[0-9]{2}\\s+(?:add-on|included))\\s*$", Pattern.CASE_INSENSITIVE);
    private final Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
    // Heavy, distinct weights for thermal paper, including the formerly light labels.
    private static final Typeface LABEL_FONT = Typeface.create(Typeface.DEFAULT, 600, false);
    private static final Typeface EMPHASIS_FONT = Typeface.create(Typeface.DEFAULT, 800, false);
    private final List<Line> lines = new ArrayList<>();

    static List<byte[]> render(InputStream logo, JSONObject order) throws IOException, JSONException {
        WebsiteReceipt receipt = new WebsiteReceipt();
        receipt.compose(order);
        return receipt.raster(BitmapFactory.decodeStream(logo));
    }

    // Same sample as v11; exercises the exact live receipt renderer without a real order.
    static JSONObject testOrder(long number) throws JSONException {
        JSONObject item = new JSONObject().put("product_name","Crispy Chicken Burger Bundle")
            .put("quantity",2).put("unit_price_pence",1000)
            .put("options","@offer 20 1250\nWings or Tenders: 3 Wings — £0.00 included\nWings Type: Baked — £0.00 included\nFries Seasoning: Cajun Dust — £0.00 included\nDip 1: Garlic Mayo — £0.00 included\nDrink 1: Red Bull — £1.00 add-on");
        return new JSONObject().put("order_reference",Receipt.reference(number)).put("customer_name","Test customer")
            .put("customer_phone","07700 900123").put("delivery_address","12 Example Road\nGrays")
            .put("postcode","RM17 6QJ").put("delivery_pence",199).put("total_pence",2199)
            .put("items",new JSONArray().put(item));
    }

    private void compose(JSONObject order) throws JSONException {
        add("THE HUNGRY FOX", 29, true, 0, true);
        add("Order #" + order.getString("order_reference"), 28, true, 0, true);
        if (order.getString("order_reference").startsWith("TEST-")) add("TEST PRINT — NOT AN ORDER", 28, true, 0, true);
        add(order.optString("created_at"), 26, false, 0, true);
        rule();
        add(order.optString("customer_name"), 26, true, 0, false);
        add(order.optString("customer_phone"), 29, true, 0, false);
        String address = order.optString("delivery_address"), postcode = order.optString("postcode");
        if (!postcode.isEmpty() && !address.toUpperCase(Locale.ROOT).contains(postcode.toUpperCase(Locale.ROOT))) address += "\n" + postcode;
        add(address, 29, true, 0, false);
        String notes = order.optString("notes");
        if (!notes.isEmpty()) { gap(8); add("Notes:", 26, false, 0, false); add(notes, 27, true, 8, false); }
        rule();
        JSONArray items = order.getJSONArray("items");
        long subtotal = 0, fullSubtotal = 0;
        String offerPercent = "";
        for (int index = 0; index < items.length(); index++) {
            if (index > 0) rule();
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
            // Preserve wording; omit decorative emoji only if unsupported by monochrome font.
            add(quantity + " × " + item.getString("product_name"), 32, true, 0, false);
            add(money(price), 27, false, 0, false);
            gap(6);
            for (String raw : options.split("\\n|, (?=[^,:]+: )")) {
                String option = INCLUDED.matcher(raw.trim()).replaceFirst("");
                if (option.isEmpty()) continue;
                String suffix = "";
                Matcher paid = PAID.matcher(option);
                if (paid.find()) { suffix = paid.group(1); option = option.substring(0, paid.start()); }
                int separator = option.indexOf(": ");
                if (separator >= 0) {
                    add(option.substring(0, separator + 1), 26, false, 0, false);
                    add(option.substring(separator + 2), 28, true, 10, false);
                } else add(option, 28, true, 10, false);
                if (!suffix.isEmpty()) add(suffix, 26, false, 10, false);
                gap(7);
            }
        }
        long delivery = order.getLong("delivery_pence"), total = order.getLong("total_pence");
        long fee = fullSubtotal > 0 && fullSubtotal < 1500 && delivery >= 400 ? 400 : 0;
        long discount = fullSubtotal - subtotal, otherAdjustment = total - subtotal - delivery;
        rule();
        add("PAYMENT SUMMARY", 24, true, 0, false);
        if (!offerPercent.isEmpty() && discount > 0) {
            add("Items before discount: " + money(fullSubtotal), 26, false, 0, false);
            add("Website discount (" + offerPercent + "%): -" + money(discount), 26, false, 0, false);
        }
        add("Items subtotal: " + money(subtotal), 26, false, 0, false);
        add("Delivery: " + money(delivery - fee), 26, false, 0, false);
        if (fee > 0) add("Small-order fee: " + money(fee), 26, false, 0, false);
        if (otherAdjustment < 0) add("Discount: -" + money(-otherAdjustment), 26, false, 0, false);
        if (otherAdjustment > 0) add("Other adjustment: +" + money(otherAdjustment), 26, false, 0, false);
        rule();
        add("TOTAL PAID", 28, true, 0, true);
        add(money(total), 43, true, 0, true);
        gap(14);
        add("Leave us a Google review!", 26, false, 0, true);
    }

    private static String money(long pence) { return NumberFormat.getCurrencyInstance(Locale.UK).format(pence / 100.0); }
    private void gap(int n) { lines.add(new Line("",n,false,0,false,1)); }
    private void rule() { gap(10); lines.add(new Line("",2,false,0,false,2)); gap(10); }

    private void style(int size, boolean bold) {
        paint.setColor(Color.BLACK);
        paint.setTextSize(size);
        paint.setTypeface(bold ? EMPHASIS_FONT : LABEL_FONT);
    }

    private void add(String text, int size, boolean bold, int indent, boolean center) {
        if (text == null || text.trim().isEmpty()) return;
        style(size,bold);
        float limit = WIDTH - 2 * MARGIN - indent - 2;
        for (String paragraph : text.split("\\n")) {
            String rest = paragraph.trim();
            while (!rest.isEmpty()) {
                int end = paint.breakText(rest, true, limit, null);
                if (end == 0) end = Character.charCount(rest.codePointAt(0));
                if (end < rest.length()) {
                    if (Character.isLowSurrogate(rest.charAt(end))) end--;
                    if (end == 0) end = Character.charCount(rest.codePointAt(0));
                    int space = rest.lastIndexOf(' ', end);
                    if (space > 0) end = space;
                }
                lines.add(new Line(rest.substring(0,end).trim(),size,bold,indent,center,0));
                rest = rest.substring(end).trim();
            }
        }
    }

    private List<byte[]> raster(Bitmap logo) throws IOException {
        int height = TOP + (logo == null ? 0 : LOGO + 14) + 24;
        for (Line line : lines) height += line.height();
        if (height > 25000) throw new IOException("Receipt is too large. Print it from the browser dashboard.");
        Bitmap image = Bitmap.createBitmap(WIDTH,height,Bitmap.Config.ARGB_8888);
        try {
            Canvas canvas = new Canvas(image);
            canvas.drawColor(Color.WHITE);
            int y = TOP;
            if (logo != null) {
                int left = (WIDTH-LOGO)/2;
                canvas.drawBitmap(logo,null,new Rect(left,y,left+LOGO,y+LOGO),paint);
                y += LOGO+14;
            }
            for (Line line : lines) {
                if (line.kind == 2) { paint.setColor(Color.BLACK); canvas.drawRect(MARGIN,y,WIDTH-MARGIN,y+2,paint); }
                else if (line.kind == 0) {
                    style(line.size,line.bold);
                    float x = line.center ? (WIDTH-paint.measureText(line.text))/2 : MARGIN+line.indent;
                    Paint.FontMetrics fm = paint.getFontMetrics();
                    canvas.drawText(line.text,x,y-fm.ascent+2,paint);
                }
                y += line.height();
            }
            byte[] pixels = new byte[WIDTH/8*height];
            int[] row = new int[WIDTH];
            for (int iy=0;iy<height;iy++) {
                image.getPixels(row,0,WIDTH,0,iy,WIDTH,1);
                for (int x=0;x<WIDTH;x++) {
                    int luminance = (299*Color.red(row[x])+587*Color.green(row[x])+114*Color.blue(row[x]))/1000;
                    // Thermal output is binary, not grayscale. Preserve the working logo,
                    // but capture more of each text glyph and add one physical dot of weight.
                    boolean logoZone = iy < TOP + (logo == null ? 0 : LOGO);
                    if (luminance < (logoZone ? 135 : 222)) {
                        int offset = iy*(WIDTH/8);
                        pixels[offset+x/8] |= (byte)(128 >>> (x%8));
                        if (!logoZone && x+1<WIDTH) pixels[offset+(x+1)/8] |= (byte)(128 >>> ((x+1)%8));
                    }
                }
            }
            return Receipt.bands(pixels,height);
        } finally { image.recycle(); if (logo != null) logo.recycle(); }
    }

    private static final class Line {
        final String text; final int size,indent,kind; final boolean bold,center;
        Line(String text,int size,boolean bold,int indent,boolean center,int kind) {
            this.text=text;this.size=size;this.bold=bold;this.indent=indent;this.center=center;this.kind=kind;
        }
        int height() { return kind==0 ? (int)Math.ceil(size*1.30)+4 : size; }
    }
}
