package uk.co.thehungryfox.kitchen;

import static uk.co.thehungryfox.kitchen.KitchenService.*;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothManager;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.res.ColorStateList;
import android.graphics.Color;
import android.graphics.BitmapFactory;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.RippleDrawable;
import android.net.Uri;
import android.os.Build;
import android.text.InputType;
import android.os.Bundle;
import android.view.Gravity;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageButton;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.PopupMenu;
import android.widget.ScrollView;
import android.widget.TextView;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

public final class KitchenActivity extends Activity {
    private static final int PAGE = Color.rgb(24, 21, 19);
    private static final int PANEL = Color.rgb(37, 31, 27);
    private static final int CREAM = Color.rgb(255, 246, 231);
    private static final int MUTED = Color.rgb(211, 190, 172);
    private static final int ORANGE = Color.rgb(255, 157, 91);
    private static final int GREEN = Color.rgb(147, 224, 177);
    private static final int ERROR = Color.rgb(255, 177, 167);
    private static final int BLUETOOTH_REQUEST = 1;
    private static final int NOTIFICATIONS_REQUEST = 2;
    private final SharedPreferences.OnSharedPreferenceChangeListener changed =
        (store, key) -> render();
    private SharedPreferences prefs;
    private LinearLayout content;
    private android.graphics.Bitmap logo;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        prefs = getSharedPreferences(PREFS, MODE_PRIVATE);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        ScrollView scroll = new ScrollView(this);
        scroll.setFillViewport(true);
        scroll.setBackgroundColor(PAGE);
        content = new LinearLayout(this);
        content.setOrientation(LinearLayout.VERTICAL);
        content.setPadding(dp(20), dp(18), dp(20), dp(18));
        scroll.addView(content);
        try (InputStream asset = getAssets().open("fox.png")) {
            logo = BitmapFactory.decodeStream(asset);
        } catch (IOException ignored) {
            // The kitchen title remains available if the bundled logo cannot be loaded.
        }
        content.setOnApplyWindowInsetsListener((view, insets) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets bars = insets.getInsets(WindowInsets.Type.systemBars()
                    | WindowInsets.Type.displayCutout());
                view.setPadding(dp(22) + bars.left, dp(18) + bars.top, dp(22) + bars.right,
                    dp(18) + bars.bottom);
            } else {
                view.setPadding(dp(22), dp(18), dp(22), dp(18));
            }
            return insets;
        });
        setContentView(scroll);
        content.requestApplyInsets();
    }

    @Override public void onStart() {
        super.onStart();
        prefs.registerOnSharedPreferenceChangeListener(changed);
        render();
        String state = prefs.getString(STATE, "");
        if (prefs.getBoolean(LIVE, false) || NEW.equals(state) || WAITING.equals(state)
                || SENDING.equals(prefs.getString(PRINT, ""))) send(RESUME);
    }

    @Override public void onStop() {
        prefs.unregisterOnSharedPreferenceChangeListener(changed);
        super.onStop();
    }

    private void render() {
        content.removeAllViews();
        addHeader();
        String printer = prefs.getString(PRINTER_NAME, "");
        boolean live = prefs.getBoolean(LIVE, false);
        String printStatus = prefs.getString(PRINT, "");
        boolean printing = live ? prefs.contains(LIVE_PRINTING) : SENDING.equals(printStatus);
        LinearLayout printerCard = card();
        text(printerCard, "Bluetooth printer", 14, MUTED, true);
        button(printerCard, printer.isEmpty() ? "Choose printer" : printer + " · Change printer",
            !printing, false, this::choosePrinter);

        if (live) {
            renderLive();
            return;
        }
        String state = prefs.getString(STATE, "");
        if (WAITING.equals(state)) {
            LinearLayout pending = card();
            text(pending, "Test order scheduled", 23, CREAM, true);
            text(pending, "The order arrives 15 seconds after you tap. You can lock the phone now.",
                16, MUTED, false);
            return;
        }

        if (prefs.contains(ORDER) && !state.isEmpty()) {
            boolean isNew = NEW.equals(state);
            LinearLayout order = card();
            text(order, isNew ? "NEW TEST ORDER" : "PREPARING", 15, isNew ? ORANGE : GREEN, true);
            text(order, Receipt.reference(prefs.getLong(ORDER, 0)), 29, CREAM, true);
            text(order, "2 × Crispy Chicken Burger Bundle", 23, CREAM, true);
            text(order, "3 wings · Baked · Cajun Dust\nGarlic Mayo · Red Bull", 16, MUTED, false);
            if (isNew) button(order, "Start Preparing", true, true, () -> send(PREPARE));
            renderPrintStatus(order, printStatus, prefs.getString(PRINT_DETAIL, ""), this::retry);
            if (isNew) return;
        }

        button(content, "Connect to Website Orders", !SENDING.equals(printStatus), false, this::connect);
        button(content, "Send Test Order in 15 Seconds", !SENDING.equals(printStatus),
            true, this::testOrder);
    }

    private void renderLive() {
        LinearLayout status = card();
        String connection = prefs.getString(CONNECTED, "Connecting to website…");
        text(status, connection, 17, CREAM, true);
        boolean updating = prefs.contains(LIVE_PREPARING);

        JSONArray orders;
        try {
            orders = new JSONArray(prefs.getString(LIVE_ORDERS, "[]"));
        } catch (JSONException invalid) {
            return;
        }
        for (String stage : new String[] {"NEW", "PREPARING", "READY"}) {
            for (int i = 0; i < orders.length(); i++) {
                JSONObject summary = orders.optJSONObject(i);
                if (summary != null && stage.equals(summary.optString("kitchen_status"))) {
                    renderLiveOrder(summary, stage, updating);
                }
            }
        }
    }

    private void renderLiveOrder(JSONObject summary, String stage, boolean updating) {
        String id = summary.optString("id");
        boolean isNew = "NEW".equals(stage);
        LinearLayout order = card();
        text(order, isNew ? "NEW WEBSITE ORDER" : stage, 15, isNew ? ORANGE : GREEN, true);
        text(order, "#" + summary.optString("order_reference"), 29, CREAM, true);
        String receipt = getLivePrintStatus(prefs, id);
        renderPrintStatus(order, receipt, prefs.getString(LIVE_DETAIL_PREFIX + id, ""), () -> retry(id));
        if (isNew) {
            button(order, "Start Preparing", !updating && !receipt.isEmpty(), true, () -> send(PREPARE, id));
        }
    }

    private void connect() {
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)
                != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[] {Manifest.permission.POST_NOTIFICATIONS}, NOTIFICATIONS_REQUEST);
            return;
        }
        if (!checkSelfPermissionBluetooth() || prefs.getString(PRINTER, "").isEmpty()) {
            choosePrinter();
            return;
        }
        if (!prefs.getString(CODE, "").isEmpty()) {
            new AlertDialog.Builder(this).setTitle("Connect to Website Orders")
                .setPositiveButton("Start", (dialog, which) -> send(LIVE))
                .setNeutralButton("New code", (dialog, which) -> enterCode())
                .setNegativeButton("Cancel", null).show();
            return;
        }
        enterCode();
    }

    private void enterCode() {
        EditText code = new EditText(this);
        code.setSingleLine(true);
        code.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
        code.setHint("Connection code");
        AlertDialog dialog = new AlertDialog.Builder(this).setTitle("Connect to Website Orders")
            .setMessage("Generate a connection code from Connect kitchen phone in your browser dashboard.")
            .setView(code).setNegativeButton("Cancel", null)
            .setNeutralButton("Open Dashboard Link", (window, which) ->
                startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(KitchenConnection.LINK))))
            .setPositiveButton("Connect", null).create();
        dialog.show();
        dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(view -> {
            String token = code.getText().toString().trim();
            if (!token.matches("[0-9a-f-]{72}")) {
                code.setError("Paste the full connection code.");
                return;
            }
            prefs.edit().putString(CODE, token).commit();
            dialog.dismiss();
            send(LIVE);
        });
    }

    private void addHeader() {
        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        row.setGravity(Gravity.CENTER_VERTICAL);
        content.addView(row);
        if (logo != null) {
            ImageView badge = new ImageView(this);
            badge.setImageBitmap(logo);
            badge.setScaleType(ImageView.ScaleType.FIT_CENTER);
            LinearLayout.LayoutParams frame = new LinearLayout.LayoutParams(dp(53), dp(53));
            frame.rightMargin = dp(13);
            row.addView(badge, frame);
        }
        LinearLayout label = new LinearLayout(this);
        label.setOrientation(LinearLayout.VERTICAL);
        row.addView(label, new LinearLayout.LayoutParams(0, -2, 1));
        text(label, "Hungry Fox Kitchen", 26, CREAM, true);
        boolean live = prefs.getBoolean(LIVE, false);
        TextView mode = text(label, live ? "WEBSITE ORDERS" : "TEST MODE", 13, ORANGE, true);
        mode.setLetterSpacing(0.09f);
        if (live) {
            ImageButton settings = new ImageButton(this);
            settings.setImageResource(android.R.drawable.ic_menu_preferences);
            settings.setImageTintList(ColorStateList.valueOf(MUTED));
            settings.setContentDescription("Settings");
            settings.setBackground(new RippleDrawable(ColorStateList.valueOf(PANEL), null, null));
            settings.setPadding(dp(12), dp(12), dp(12), dp(12));
            settings.setScaleType(ImageView.ScaleType.FIT_CENTER);
            row.addView(settings, new LinearLayout.LayoutParams(dp(46), dp(46)));
            settings.setOnClickListener(this::showSettings);
        }
    }

    private void showSettings(android.view.View anchor) {
        PopupMenu menu = new PopupMenu(this, anchor);
        menu.getMenu().add("Pause alerts and printing on this phone")
            .setEnabled(!prefs.contains(LIVE_PRINTING) && !prefs.contains(LIVE_PREPARING));
        menu.setOnMenuItemClickListener(item -> {
            new AlertDialog.Builder(this).setTitle("Pause this phone?")
                .setMessage("Website orders will still appear in the browser dashboard.")
                .setNegativeButton("Keep connected", null)
                .setPositiveButton("Pause", (dialog, which) -> {
                    if (!prefs.contains(LIVE_PRINTING) && !prefs.contains(LIVE_PREPARING)) send(PAUSE);
                }).show();
            return true;
        });
        menu.show();
    }

    private void renderPrintStatus(LinearLayout order, String status, String detail, Runnable retryPrint) {
        switch (status) {
            case SENDING:
                text(order, "Sending receipt…", 16, MUTED, false);
                break;
            case SENT:
                text(order, "Receipt sent to printer", 16, GREEN, true);
                break;
            case FAILED:
                text(order, "Receipt not sent", 16, ERROR, true);
                text(order, detail.isEmpty() ? "Check that the printer is on and paired." : detail,
                    15, MUTED, false);
                button(order, "Retry Print", true, false, retryPrint);
                break;
            case CHECK_PAPER:
                text(order, "Check the paper before retrying", 16, ERROR, true);
                button(order, "Retry Print", true, false, () -> new AlertDialog.Builder(this)
                    .setMessage("Only retry if no complete receipt printed.")
                    .setNegativeButton("Cancel", null)
                    .setPositiveButton("Retry Print", (dialog, which) -> retryPrint.run()).show());
                break;
            default:
                break;
        }
    }

    private void send(String action) {
        send(action, null);
    }

    private void send(String action, String id) {
        Intent command = new Intent(this, KitchenService.class).setAction(action);
        if (id != null) command.putExtra(ORDER_ID, id);
        startForegroundService(command);
    }

    private void testOrder() {
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)
                != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[] {Manifest.permission.POST_NOTIFICATIONS}, NOTIFICATIONS_REQUEST);
            return;
        }
        if (checkSelfPermissionBluetooth()) send(TEST);
        else requestPermissions(new String[] {Manifest.permission.BLUETOOTH_CONNECT}, BLUETOOTH_REQUEST);
    }

    private void retry() {
        retry(null);
    }

    private void retry(String id) {
        if (prefs.getString(PRINTER, "").isEmpty() || !checkSelfPermissionBluetooth()) {
            choosePrinter();
        } else {
            send(RETRY, id);
        }
    }

    private boolean checkSelfPermissionBluetooth() {
        return Build.VERSION.SDK_INT < 31 || checkSelfPermission(Manifest.permission.BLUETOOTH_CONNECT)
            == PackageManager.PERMISSION_GRANTED;
    }

    private void choosePrinter() {
        if (!checkSelfPermissionBluetooth()) {
            requestPermissions(new String[] {Manifest.permission.BLUETOOTH_CONNECT}, BLUETOOTH_REQUEST);
            return;
        }
        BluetoothManager manager = getSystemService(BluetoothManager.class);
        BluetoothAdapter adapter = manager == null ? null : manager.getAdapter();
        if (adapter == null || !adapter.isEnabled()) {
            message("Turn on Bluetooth and pair the receipt printer in Android settings.");
            return;
        }
        List<BluetoothDevice> devices = new ArrayList<>(adapter.getBondedDevices());
        devices.sort(Comparator.comparing(this::printerLabel, String.CASE_INSENSITIVE_ORDER));
        if (devices.isEmpty()) {
            message("Pair the Xprinter in Android Bluetooth settings, then choose it here.");
            return;
        }
        String[] labels = devices.stream().map(this::printerLabel).toArray(String[]::new);
        new AlertDialog.Builder(this).setTitle("Select the paired receipt printer")
            .setItems(labels, (dialog, which) -> prefs.edit()
                .putString(PRINTER, devices.get(which).getAddress())
                .putString(PRINTER_NAME, labels[which]).apply())
            .setNegativeButton("Cancel", null).show();
    }

    private String printerLabel(BluetoothDevice device) {
        String name = device.getName();
        return name == null || name.isEmpty() ? device.getAddress() : name;
    }

    @Override public void onRequestPermissionsResult(int code, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(code, permissions, results);
        if (results.length == 0 || results[0] != PackageManager.PERMISSION_GRANTED) {
            message(code == BLUETOOTH_REQUEST ? "Allow Nearby Devices to select your printer."
                : "Allow notifications to test the kitchen order alert.");
        } else if (code == BLUETOOTH_REQUEST) {
            choosePrinter();
        } else if (code == NOTIFICATIONS_REQUEST) {
            testOrder();
        }
    }

    private void message(String text) {
        new AlertDialog.Builder(this).setMessage(text).setPositiveButton("OK", null).show();
    }

    private LinearLayout card() {
        LinearLayout card = new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setPadding(dp(16), dp(14), dp(16), dp(14));
        card.setBackground(rounded(PANEL, 16));
        LinearLayout.LayoutParams frame = new LinearLayout.LayoutParams(-1, -2);
        frame.setMargins(0, dp(14), 0, 0);
        content.addView(card, frame);
        return card;
    }

    private GradientDrawable rounded(int color, int radius) {
        GradientDrawable shape = new GradientDrawable();
        shape.setCornerRadius(dp(radius));
        shape.setColor(color);
        return shape;
    }

    private TextView text(LinearLayout parent, String value, int size, int color, boolean bold) {
        TextView label = new TextView(this);
        label.setText(value);
        label.setTextSize(size);
        label.setTextColor(color);
        label.setPadding(0, dp(3), 0, dp(3));
        if (bold) label.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        parent.addView(label, new LinearLayout.LayoutParams(-1, -2));
        return label;
    }

    private void button(LinearLayout parent, String label, boolean enabled, boolean primary, Runnable action) {
        Button control = new Button(this);
        control.setText(label);
        control.setTextSize(primary ? 18 : 16);
        control.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        control.setTextColor(!enabled ? MUTED : primary ? PAGE : CREAM);
        control.setAllCaps(false);
        control.setEnabled(enabled);
        control.setMinHeight(dp(primary ? 58 : 48));
        control.setPadding(dp(12), dp(8), dp(12), dp(8));
        control.setBackground(new RippleDrawable(ColorStateList.valueOf(0x22000000),
            rounded(enabled && primary ? ORANGE : Color.rgb(59, 49, 41), 11), null));
        LinearLayout.LayoutParams frame = new LinearLayout.LayoutParams(-1, -2);
        frame.topMargin = dp(10);
        parent.addView(control, frame);
        control.setOnClickListener(view -> action.run());
    }

    private int dp(int value) {
        return (int) (value * getResources().getDisplayMetrics().density + 0.5f);
    }
}
