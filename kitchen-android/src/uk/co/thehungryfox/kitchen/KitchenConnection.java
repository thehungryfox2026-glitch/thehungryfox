package uk.co.thehungryfox.kitchen;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import org.json.JSONException;
import org.json.JSONObject;

final class KitchenConnection {
    static final String LINK =
        "https://hungryfox-api.thehungryfox2026.workers.dev/kitchen/device/link";
    private static final String API = LINK.substring(0, LINK.lastIndexOf('/'));

    static JSONObject orders(String code) throws IOException, JSONException {
        return request(code, "/active", "GET");
    }

    static JSONObject receipt(String code, String id) throws IOException, JSONException {
        return request(code, "/orders/" + orderId(id), "GET").getJSONObject("order");
    }

    static void prepare(String code, String id) throws IOException, JSONException {
        request(code, "/orders/" + orderId(id) + "/prepare", "POST");
    }

    static JSONObject claimPrint(String code) throws IOException, JSONException {
        return request(code, "/print/claim", "POST").optJSONObject("job");
    }

    static void finishPrint(String code, String job, String status) throws IOException, JSONException {
        if (!status.matches("sent|failed|check_paper")) throw new IOException("Invalid print status");
        request(code, "/print/" + orderId(job) + "/" + status, "POST");
    }

    private static String orderId(String id) throws IOException {
        if (!id.matches("[a-f0-9-]{36}")) throw new IOException("Invalid order reference.");
        return id;
    }

    private static JSONObject request(String code, String path, String method)
            throws IOException, JSONException {
        HttpURLConnection connection = (HttpURLConnection) new URL(API + path).openConnection();
        try {
            connection.setInstanceFollowRedirects(false);
            connection.setConnectTimeout(8_000);
            connection.setReadTimeout(8_000);
            connection.setRequestMethod(method);
            connection.setRequestProperty("Authorization", "Bearer " + code);
            int status = connection.getResponseCode();
            if (status == 401) throw new IOException("Connection code rejected. Connect the phone again.");
            if (status == 409) throw new IOException("This order has already changed on the website.");
            if (status != 200) throw new IOException("Website connection unavailable (HTTP " + status + ").");
            try (InputStream input = connection.getInputStream();
                 ByteArrayOutputStream body = new ByteArrayOutputStream()) {
                byte[] buffer = new byte[4096];
                int read;
                while ((read = input.read(buffer)) != -1) {
                    if (body.size() + read > 512_000) throw new IOException("Order response is too large.");
                    body.write(buffer, 0, read);
                }
                return new JSONObject(body.toString("UTF-8"));
            }
        } finally {
            connection.disconnect();
        }
    }
}
