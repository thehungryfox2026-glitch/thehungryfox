package uk.co.thehungryfox.kitchen;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothManager;
import android.bluetooth.BluetoothSocket;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.res.AssetFileDescriptor;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.media.Ringtone;
import android.media.RingtoneManager;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.TimeUnit;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.json.JSONException;
import org.json.JSONObject;

public final class KitchenService extends Service {
    static final String PREFS = "kitchen_test";
    static final String ORDER = "order";
    static final String STATE = "state";
    static final String PRINTER = "printer";
    static final String PRINTER_NAME = "printer_name";
    static final String PRINT = "print";
    static final String PRINT_DETAIL = "print_detail";
    static final String TEST = "test";
    static final String PREPARE = "prepare";
    static final String RETRY = "retry";
    static final String RESUME = "resume";
    static final String WAITING = "waiting";
    static final String NEW = "new";
    static final String PREPARING = "preparing";
    static final String SENDING = "sending";
    static final String SENT = "sent";
    static final String FAILED = "failed";
    static final String CHECK_PAPER = "check_paper";
    static final String LIVE = "live";
    static final String CODE = "device_code";
    static final String PAUSE = "pause";
    static final String CONNECTED = "connection_status";
    static final String LIVE_ID = "live_order_id";
    static final String LIVE_REFERENCE = "live_reference";
    static final String LIVE_PRINT = "live_print_status";
    static final String LIVE_PRINT_DETAIL = "live_print_detail";
    private static final String LIVE_RESULT_PREFIX = "receipt_for_";
    private static final long POLL_INTERVAL = 15_000;
    private static final String CHANNEL = "kitchen_test";
    private static final int NOTIFICATION = 51;
    private static final UUID SERIAL_PORT = UUID.fromString("00001101-0000-1000-8000-00805F9B34FB");

    private static final Pattern PERMISSION_NAME = Pattern.compile("android\\.permission\\.([A-Z_]+)");

    private final Handler handler = new Handler(Looper.getMainLooper());
    private final ScheduledExecutorService worker = Executors.newScheduledThreadPool(2);
    private final ExecutorService network = Executors.newSingleThreadExecutor();
    private final Runnable pollTask = () -> poll(false);
    private SharedPreferences prefs;
    private JSONObject liveOrder;
    private boolean networkBusy;
    private boolean preparing;
    private String retryOrder = "";
    private long connectionGeneration;
    private MediaPlayer kitchenAlarm;
    private Ringtone phoneAlarm;
    private PowerManager.WakeLock lock;
    private volatile BluetoothSocket activeSocket;
    private boolean printBusy;

    @Override public void onCreate() {
        super.onCreate();
        prefs = getSharedPreferences(PREFS, MODE_PRIVATE);
        if (WAITING.equals(prefs.getString(STATE, ""))) {
            prefs.edit().remove(STATE).commit();
        }
        if (SENDING.equals(prefs.getString(PRINT, ""))) {
            prefs.edit().putString(PRINT, CHECK_PAPER).commit();
        }
        if (SENDING.equals(prefs.getString(LIVE_PRINT, ""))) {
            prefs.edit().putString(LIVE_PRINT, CHECK_PAPER).commit();
        }
        NotificationChannel channel = new NotificationChannel(CHANNEL,
            "Kitchen test orders", NotificationManager.IMPORTANCE_DEFAULT);
        channel.setSound(null, null);
        getSystemService(NotificationManager.class).createNotificationChannel(channel);
    }

    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        startForeground(NOTIFICATION, notification());
        String action = intent == null ? "" : intent.getAction();
        if (LIVE.equals(action) || prefs.getBoolean(LIVE, false)) {
            if (PAUSE.equals(action)) {
                pauseLive();
                return START_NOT_STICKY;
            }
            if (PREPARE.equals(action)) acknowledgeLive();
            else {
                if (lock == null && !printBusy) startLive();
                if (RETRY.equals(action) && !printBusy) retryOrder = prefs.getString(LIVE_ID, "");
                poll(false);
            }
            return prefs.getBoolean(LIVE, false) ? START_STICKY : START_NOT_STICKY;
        }
        String state = prefs.getString(STATE, "");
        if (TEST.equals(action) && !WAITING.equals(state) && !NEW.equals(state) && !printBusy) {
            queueTest();
        } else if (PREPARE.equals(action) && NEW.equals(state)) {
            prefs.edit().putString(STATE, PREPARING).commit();
            stopAlarm();
            finishIfIdle();
        } else if (RETRY.equals(action) && !WAITING.equals(state) && prefs.contains(ORDER)
            && !printBusy && (FAILED.equals(prefs.getString(PRINT, ""))
                || CHECK_PAPER.equals(prefs.getString(PRINT, "")))) {
            if (NEW.equals(state)) startAlarm();
            print();
        } else if (NEW.equals(state)) {
            startAlarm();
        } else {
            finishIfIdle();
        }
        return START_NOT_STICKY;
    }

    private void startLive() {
        if (prefs.getString(CODE, "").isEmpty()) {
            prefs.edit().putString(CONNECTED, "Enter the kitchen connection code.").apply();
            finishIfIdle();
            return;
        }
        handler.removeCallbacksAndMessages(null);
        stopAlarm();
        if (lock != null && lock.isHeld()) lock.release();
        lock = getSystemService(PowerManager.class)
            .newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "HungryFox:LiveKitchen");
        lock.acquire();
        prefs.edit().putBoolean(LIVE, true).remove(STATE)
            .putString(CONNECTED, "Connecting to website…").commit();
        updateNotification();
    }

    private void pauseLive() {
        if (printBusy || preparing) return;
        ++connectionGeneration;
        handler.removeCallbacks(pollTask);
        retryOrder = "";
        stopAlarm();
        liveOrder = null;
        prefs.edit().putBoolean(LIVE, false).remove(LIVE_REFERENCE).remove(CONNECTED).commit();
        finishIfIdle();
    }

    private void poll(boolean immediateAfterPrepare) {
        if (!prefs.getBoolean(LIVE, false)) return;
        handler.removeCallbacks(pollTask);
        if (networkBusy || printBusy) {
            handler.postDelayed(pollTask, immediateAfterPrepare ? 1000 : POLL_INTERVAL);
            return;
        }
        String code = prefs.getString(CODE, "");
        long generation = connectionGeneration;
        networkBusy = true;
        network.execute(() -> {
            try {
                JSONObject snapshot = KitchenConnection.orders(code);
                handler.post(() -> {
                    networkBusy = false;
                    if (generation != connectionGeneration) return;
                    applyOrders(snapshot);
                    handler.postDelayed(pollTask, POLL_INTERVAL);
                });
            } catch (IOException | JSONException failure) {
                handler.post(() -> {
                    networkBusy = false;
                    if (generation != connectionGeneration) return;
                    prefs.edit().putString(CONNECTED, failure instanceof IOException
                        ? failure.getMessage() : "Could not read website orders.").apply();
                    handler.postDelayed(pollTask, POLL_INTERVAL);
                });
            }
        });
    }

    private void applyOrders(JSONObject snapshot) {
        setConnected("Connected · Watching for paid website orders");
        JSONObject next = snapshot.optJSONObject("order");
        liveOrder = next;
        if (next == null) {
            stopAlarm();
            retryOrder = "";
            if (prefs.contains(LIVE_REFERENCE)) prefs.edit().remove(LIVE_REFERENCE).apply();
            updateNotification();
            return;
        }
        String id = next.optString("id");
        if (!id.matches("[a-f0-9-]{36}")) return;
        boolean firstSeen = !id.equals(prefs.getString(LIVE_ID, ""));
        if (firstSeen) {
            String lastResult = prefs.getString(LIVE_RESULT_PREFIX + id, "");
            prefs.edit().putString(LIVE_ID, id)
                .putString(LIVE_PRINT, SENDING.equals(lastResult) ? CHECK_PAPER : lastResult)
                .remove(LIVE_PRINT_DETAIL)
                .putString(LIVE_REFERENCE, next.optString("order_reference")).commit();
        } else if (!prefs.contains(LIVE_REFERENCE)) {
            prefs.edit().putString(LIVE_REFERENCE, next.optString("order_reference")).commit();
        }
        startAlarm();
        updateNotification();
        String printed = prefs.getString(LIVE_PRINT, "");
        boolean retry = id.equals(retryOrder) && (FAILED.equals(printed) || CHECK_PAPER.equals(printed));
        retryOrder = "";
        if (printed.isEmpty() || retry) print(next);
    }

    private void acknowledgeLive() {
        if (liveOrder == null || preparing) return;
        String id = liveOrder.optString("id");
        String code = prefs.getString(CODE, "");
        preparing = true;
        setConnected("Updating order…");
        network.execute(() -> {
            try {
                KitchenConnection.prepare(code, id);
                handler.post(() -> {
                    preparing = false;
                    liveOrder = null;
                    prefs.edit().remove(LIVE_REFERENCE).apply();
                    stopAlarm();
                    setConnected("Order marked preparing");
                    updateNotification();
                    poll(true);
                });
            } catch (IOException | JSONException failure) {
                handler.post(() -> {
                    preparing = false;
                    setConnected(failure instanceof IOException ? failure.getMessage() : "Could not update order.");
                    handler.removeCallbacks(pollTask);
                    handler.postDelayed(pollTask, 2_000);
                });
            }
        });
    }

    private void setConnected(String message) {
        if (!message.equals(prefs.getString(CONNECTED, ""))) prefs.edit().putString(CONNECTED, message).apply();
    }

    private boolean alarmNeeded() {
        return prefs.getBoolean(LIVE, false) ? liveOrder != null : NEW.equals(prefs.getString(STATE, ""));
    }

    private void queueTest() {
        long number = prefs.getLong(ORDER, 0) + 1;
        prefs.edit().putLong(ORDER, number).putString(STATE, WAITING)
            .remove(PRINT).remove(PRINT_DETAIL).commit();
        lock = getSystemService(PowerManager.class)
            .newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "HungryFox:KitchenTest");
        lock.acquire(45_000);
        updateNotification();
        handler.postDelayed(() -> {
            prefs.edit().putString(STATE, NEW).commit();
            startAlarm();
            updateNotification();
            print();
        }, 15_000);
    }

    private Notification notification() {
        String state = prefs.getString(STATE, "");
        String message = WAITING.equals(state) ? "Test order due in 15 seconds"
            : NEW.equals(state) ? "New test order · Open to start preparing" : "Kitchen printer test";
        boolean live = prefs.getBoolean(LIVE, false);
        if (live) message = liveOrder == null ? "Watching for paid website orders" : "New website order";
        PendingIntent open = PendingIntent.getActivity(this, 0, new Intent(this, KitchenActivity.class),
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        return new Notification.Builder(this, CHANNEL)
            .setSmallIcon(android.R.drawable.ic_dialog_info)
            .setContentTitle(live ? "Hungry Fox Kitchen" : "Hungry Fox Kitchen (Test)").setContentText(message)
            .setContentIntent(open).setOngoing(true).setVisibility(Notification.VISIBILITY_PRIVATE)
            .setOnlyAlertOnce(true).build();
    }

    private void updateNotification() {
        getSystemService(NotificationManager.class).notify(NOTIFICATION, notification());
    }

    private void startAlarm() {
        if (kitchenAlarm != null || phoneAlarm != null) return;
        AudioAttributes attributes = new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ALARM)
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build();
        MediaPlayer player = new MediaPlayer();
        kitchenAlarm = player;
        player.setOnErrorListener((failed, what, extra) -> {
            fallbackAlarm(failed, attributes);
            return true;
        });
        player.setOnPreparedListener(ready -> {
            if (kitchenAlarm != ready || !alarmNeeded()) return;
            try {
                ready.setLooping(true);
                ready.start();
            } catch (IllegalStateException failure) {
                fallbackAlarm(ready, attributes);
            }
        });
        try (AssetFileDescriptor tone = getAssets().openFd("kitchen-alert.wav")) {
            player.setAudioAttributes(attributes);
            player.setDataSource(tone.getFileDescriptor(), tone.getStartOffset(), tone.getLength());
            player.prepareAsync();
        } catch (IOException | RuntimeException failure) {
            fallbackAlarm(player, attributes);
        }
    }

    private void fallbackAlarm(MediaPlayer player, AudioAttributes attributes) {
        if (kitchenAlarm != player) return;
        kitchenAlarm = null;
        player.release();
        if (!alarmNeeded()) return;
        phoneAlarm = RingtoneManager.getRingtone(this,
            RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM));
        if (phoneAlarm == null) return;
        phoneAlarm.setAudioAttributes(attributes);
        phoneAlarm.setLooping(true);
        phoneAlarm.play();
    }

    private void stopAlarm() {
        if (kitchenAlarm != null) {
            MediaPlayer player = kitchenAlarm;
            kitchenAlarm = null;
            player.release();
        }
        if (phoneAlarm != null) phoneAlarm.stop();
        phoneAlarm = null;
    }

    private void print() {
        print(null);
    }

    private void print(JSONObject websiteOrder) {
        String statusKey = websiteOrder == null ? PRINT : LIVE_PRINT;
        String detailKey = websiteOrder == null ? PRINT_DETAIL : LIVE_PRINT_DETAIL;
        String address = prefs.getString(PRINTER, "");
        if (address.isEmpty()) {
            prefs.edit().putString(statusKey, FAILED)
                .putString(detailKey, "Choose the paired Xprinter first.").commit();
            finishIfIdle();
            return;
        }
        long number = prefs.getLong(ORDER, 0);
        String resultKey = websiteOrder == null ? statusKey : LIVE_RESULT_PREFIX + websiteOrder.optString("id");
        if (!prefs.edit().putString(statusKey, SENDING).putString(resultKey, SENDING).remove(detailKey).commit()) {
            prefs.edit().putString(statusKey, FAILED).apply();
            finishIfIdle();
            return;
        }
        printBusy = true;
        worker.execute(() -> {
            boolean beganWriting = false;
            String result;
            String detail = "";
            String stage = "checking Bluetooth";
            try {
                BluetoothManager manager = getSystemService(BluetoothManager.class);
                BluetoothAdapter adapter = manager == null ? null : manager.getAdapter();
                if (adapter == null || !adapter.isEnabled()) {
                    throw new IOException("Bluetooth is off. Turn it on and retry.");
                }
                stage = "checking the printer pairing";
                BluetoothDevice device = adapter.getRemoteDevice(address);
                if (device.getBondState() != BluetoothDevice.BOND_BONDED) {
                    throw new IOException("Android no longer shows this printer as paired.");
                }
                List<byte[]> receipt;
                String assetName = websiteOrder == null ? "receipt.bin" : "fox.png";
                try (InputStream asset = getAssets().open(assetName)) {
                    receipt = websiteOrder == null ? Receipt.testOrder(asset, number)
                        : WebsiteReceipt.render(asset, websiteOrder);
                } catch (JSONException invalidOrder) {
                    throw new IOException("Order details are incomplete. Print from the browser dashboard.", invalidOrder);
                }
                stage = "opening the printer connection";
                try (BluetoothSocket socket = connectPrinter(device)) {
                    ScheduledFuture<?> deadline = worker.schedule(
                        () -> closeSocket(socket), Math.max(45, 15 + receipt.size() / 5), TimeUnit.SECONDS);
                    try {
                        stage = "opening the print stream";
                        OutputStream stream = socket.getOutputStream();
                        beganWriting = true;
                        for (int index = 0; index < receipt.size(); index++) {
                            stream.write(receipt.get(index));
                            stream.flush();
                            if (index > 0 && index < receipt.size() - 1) {
                                try {
                                    Thread.sleep(110);
                                } catch (InterruptedException interrupted) {
                                    Thread.currentThread().interrupt();
                                    throw new IOException("Printing was interrupted.", interrupted);
                                }
                            }
                        }
                    } finally {
                        deadline.cancel(false);
                        activeSocket = null;
                    }
                }
                result = SENT;
            } catch (SecurityException failure) {
                result = beganWriting ? CHECK_PAPER : FAILED;
                detail = beganWriting ? "" : bluetoothRejection(stage, failure);
            } catch (IOException | RuntimeException failure) {
                result = beganWriting ? CHECK_PAPER : FAILED;
                detail = beganWriting ? "" : failure instanceof IOException && failure.getMessage() != null
                    ? failure.getMessage() : "Couldn’t open the printer connection.";
            }
            final String status = result;
            final String message = detail;
            handler.post(() -> {
                prefs.edit().putString(statusKey, status).putString(resultKey, status)
                    .putString(detailKey, message).commit();
                printBusy = false;
                finishIfIdle();
            });
        });
    }

    private String bluetoothRejection(String stage, SecurityException failure) {
        boolean granted = Build.VERSION.SDK_INT < 31
            || checkSelfPermission(Manifest.permission.BLUETOOTH_CONNECT) == PackageManager.PERMISSION_GRANTED;
        if (!granted) return "Allow Nearby devices for the kitchen app, then retry.";
        String error = failure.getMessage();
        Matcher permission = PERMISSION_NAME.matcher(error == null ? "" : error);
        String detail = permission.find() ? " (" + permission.group(1) + ")" : "";
        return "Android blocked printing while " + stage + detail
            + ". Nearby devices access is already allowed.";
    }

    private BluetoothSocket connectPrinter(BluetoothDevice device) throws IOException {
        try {
            return connectSocket(device.createRfcommSocketToServiceRecord(SERIAL_PORT));
        } catch (IOException standardConnectionFailed) {
            // Use the compatibility connection only for the already paired printer and
            // only before sending any bytes.
            try {
                return connectSocket(device.createInsecureRfcommSocketToServiceRecord(SERIAL_PORT));
            } catch (IOException compatibilityConnectionFailed) {
                throw new IOException("Paired, but neither Bluetooth print connection opened. "
                    + "Close Cleantar and check that the Xprinter is on.");
            }
        }
    }

    private BluetoothSocket connectSocket(BluetoothSocket socket) throws IOException {
        activeSocket = socket;
        ScheduledFuture<?> deadline = worker.schedule(() -> closeSocket(socket), 12, TimeUnit.SECONDS);
        boolean connected = false;
        try {
            socket.connect();
            connected = true;
            return socket;
        } finally {
            deadline.cancel(false);
            if (!connected) {
                closeSocket(socket);
                activeSocket = null;
            }
        }
    }

    private void finishIfIdle() {
        String state = prefs.getString(STATE, "");
        if (prefs.getBoolean(LIVE, false) || NEW.equals(state) || WAITING.equals(state) || printBusy) return;
        stopForeground(STOP_FOREGROUND_REMOVE);
        stopSelf();
    }

    private static void closeSocket(BluetoothSocket socket) {
        if (socket == null) return;
        try { socket.close(); } catch (IOException ignored) { }
    }

    @Override public void onDestroy() {
        handler.removeCallbacksAndMessages(null);
        stopAlarm();
        closeSocket(activeSocket);
        worker.shutdownNow();
        network.shutdownNow();
        if (lock != null && lock.isHeld()) lock.release();
        if (WAITING.equals(prefs.getString(STATE, ""))) prefs.edit().remove(STATE).commit();
        if (SENDING.equals(prefs.getString(PRINT, ""))) {
            prefs.edit().putString(PRINT, CHECK_PAPER).commit();
        }
        if (SENDING.equals(prefs.getString(LIVE_PRINT, ""))) {
            prefs.edit().putString(LIVE_PRINT, CHECK_PAPER).commit();
        }
        super.onDestroy();
    }

    @Override public IBinder onBind(Intent intent) { return null; }
}
