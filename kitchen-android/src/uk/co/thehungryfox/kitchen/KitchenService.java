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
import org.json.JSONArray;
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
    static final String LIVE_ORDERS = "active_website_orders";
    static final String ORDER_ID = "website_order_id";
    static final String LIVE_PRINTING = "website_order_printing";
    static final String LIVE_PREPARING = "website_order_preparing";
    static final String LIVE_RESULT_PREFIX = "receipt_for_";
    static final String LIVE_DETAIL_PREFIX = "receipt_detail_for_";
    private static final long POLL_INTERVAL = 15_000;
    private static final String CHANNEL = "kitchen_test";
    private static final int NOTIFICATION = 51;
    private static final UUID SERIAL_PORT = UUID.fromString("00001101-0000-1000-8000-00805F9B34FB");

    private static final Pattern PERMISSION_NAME = Pattern.compile("android\\.permission\\.([A-Z_]+)");

    private final Handler handler = new Handler(Looper.getMainLooper());
    private final ScheduledExecutorService worker = Executors.newScheduledThreadPool(2);
    private final ExecutorService network = Executors.newSingleThreadExecutor();
    private final Runnable pollTask = this::poll;
    private SharedPreferences prefs;
    private JSONArray activeOrders = new JSONArray();
    private boolean networkBusy;
    private String preparingId = "";
    private String retryOrder = "";
    private long connectionGeneration;
    private MediaPlayer kitchenAlarm;
    private Ringtone phoneAlarm;
    private PowerManager.WakeLock lock;
    private volatile BluetoothSocket activeSocket;
    private boolean printBusy;
    private String remoteJob = "";
    private static final String REMOTE_JOB = "remote_print_job", REMOTE_RESULT = "remote_print_result";
    static final String REMOTE_MESSAGE = "remote_print_message";


    @Override public void onCreate() {
        super.onCreate();
        prefs = getSharedPreferences(PREFS, MODE_PRIVATE);
        if (WAITING.equals(prefs.getString(STATE, ""))) {
            prefs.edit().remove(STATE).commit();
        }
        if (SENDING.equals(prefs.getString(PRINT, ""))) {
            prefs.edit().putString(PRINT, CHECK_PAPER).commit();
        }
        prefs.edit().remove(LIVE_PRINTING).remove(LIVE_PREPARING).commit();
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
            if (lock == null && !printBusy) startLive();
            String orderId = intent == null ? null : intent.getStringExtra(ORDER_ID);
            if (PREPARE.equals(action) && orderId != null) acknowledgeLive(orderId);
            else {
                if (RETRY.equals(action) && orderId != null && !printBusy) retryOrder = orderId;
                poll();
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
        if (printBusy || !preparingId.isEmpty()) return;
        ++connectionGeneration;
        handler.removeCallbacks(pollTask);
        retryOrder = "";
        stopAlarm();
        activeOrders = new JSONArray();
        prefs.edit().putBoolean(LIVE, false).remove(LIVE_ORDERS).remove(CONNECTED).commit();
        finishIfIdle();
    }

    private void poll() {
        if (!prefs.getBoolean(LIVE, false)) return;
        handler.removeCallbacks(pollTask);
        if (networkBusy || printBusy || !preparingId.isEmpty()) {
            handler.postDelayed(pollTask, POLL_INTERVAL);
            return;
        }
        String code = prefs.getString(CODE, "");
        long generation = connectionGeneration;
        networkBusy = true;
        network.execute(() -> {
            try {
                JSONArray orders = KitchenConnection.orders(code).getJSONArray("orders");
                handler.post(() -> {
                    networkBusy = false;
                    if (generation != connectionGeneration) return;
                    if (preparingId.isEmpty()) {
                        publishOrders(orders);
                        setConnected("Connected · Watching for paid website orders");
                        fetchNextReceipt();
                    }
                    handler.postDelayed(pollTask, POLL_INTERVAL);
                });
            } catch (IOException | JSONException failure) {
                networkFailure(generation, failure, "Could not read website orders.");
            }
        });
    }

    private void publishOrders(JSONArray orders) {
        activeOrders = orders;
        String cards = orders.toString();
        if (!cards.equals(prefs.getString(LIVE_ORDERS, ""))) {
            prefs.edit().putString(LIVE_ORDERS, cards).apply();
        }
        if (hasNewOrder()) startAlarm();
        else stopAlarm();
        updateNotification();
    }

    private boolean hasNewOrder() {
        for (int i = 0; i < activeOrders.length(); i++) {
            JSONObject order = activeOrders.optJSONObject(i);
            if (order != null && isNew(order)) return true;
        }
        return false;
    }

    private static boolean isNew(JSONObject order) {
        return "NEW".equals(order.optString("kitchen_status"));
    }

    private JSONObject activeOrder(String id) {
        for (int i = 0; i < activeOrders.length(); i++) {
            JSONObject order = activeOrders.optJSONObject(i);
            if (order != null && id.equals(order.optString("id"))) return order;
        }
        return null;
    }

    private void fetchNextReceipt() {
        String requested = retryOrder;
        retryOrder = "";
        JSONObject retry = activeOrder(requested);
        String status = getLivePrintStatus(prefs, requested);
        if (retry != null && (SENT.equals(status) || FAILED.equals(status) || CHECK_PAPER.equals(status))) {
            fetchReceipt(requested);
            return;
        }
        for (int i = 0; i < activeOrders.length(); i++) {
            JSONObject order = activeOrders.optJSONObject(i);
            if (order == null || !isNew(order)) continue;
            String id = order.optString("id");
            if (!id.isEmpty() && getLivePrintStatus(prefs, id).isEmpty()) {
                fetchReceipt(id);
                return;
            }
        }
        fetchDashboardPrint();
    }

    private void fetchDashboardPrint() {
        if (networkBusy || printBusy || !prefs.getBoolean(LIVE, false)) return;
        final String code = prefs.getString(CODE, "");
        final long generation = connectionGeneration;
        final String unfinished = prefs.getString(REMOTE_JOB, "");
        final String result = prefs.getString(REMOTE_RESULT, CHECK_PAPER);
        networkBusy = true;
        network.execute(() -> {
            try {
                if (!unfinished.isEmpty()) {
                    KitchenConnection.finishPrint(code, unfinished, result);
                    prefs.edit().remove(REMOTE_JOB).remove(REMOTE_RESULT).commit();
                }
                JSONObject job = KitchenConnection.claimPrint(code);
                handler.post(() -> {
                    networkBusy = false;
                    if (job == null) return;
                    String jobId = job.optString("id");
                    if (!jobId.matches("[a-f0-9-]{36}")) return;
                    // Persist before writing. If Android stops during printing, don't
                    // automatically duplicate the receipt; require a paper check.
                    if (!prefs.edit().putString(REMOTE_JOB, jobId)
                        .putString(REMOTE_RESULT, CHECK_PAPER).commit()) return;
                    if (generation != connectionGeneration || !prefs.getBoolean(LIVE,false)) {
                        prefs.edit().putString(REMOTE_RESULT, FAILED).commit();
                        return;
                    }
                    remoteJob = jobId;
                    prefs.edit().putString(REMOTE_MESSAGE, "Dashboard receipt: sending to printer…").apply();
                    try {
                        JSONObject order = job.optBoolean("test", false)
                            ? WebsiteReceipt.testOrder(System.currentTimeMillis() % 100000).put("id", "remote-test")
                            : job.getJSONObject("order");
                        print(order);
                    } catch (JSONException invalid) {
                        finishRemotePrint(FAILED);
                        poll();
                    }
                });
            } catch (IOException | JSONException failure) {
                // Older backend remains usable for automatic website orders.
                handler.post(() -> {
                    networkBusy = false;
                    if (generation == connectionGeneration) {
                        prefs.edit().putString(REMOTE_MESSAGE,"Dashboard printing: waiting for connection").apply();
                    }
                });
            }
        });
    }

    private void finishRemotePrint(String status) {
        if (remoteJob.isEmpty()) return;
        prefs.edit().putString(REMOTE_JOB,remoteJob).putString(REMOTE_RESULT,status)
            .putString(REMOTE_MESSAGE,SENT.equals(status)?"Dashboard receipt: sent to printer":
                CHECK_PAPER.equals(status)?"Dashboard receipt: check paper before retrying":"Dashboard receipt: not sent; retry on dashboard").commit();
        remoteJob = "";
    }

    private void fetchReceipt(String id) {
        long generation = connectionGeneration;
        String code = prefs.getString(CODE, "");
        networkBusy = true;
        network.execute(() -> {
            try {
                JSONObject order = KitchenConnection.receipt(code, id);
                handler.post(() -> {
                    networkBusy = false;
                    if (generation == connectionGeneration) print(order);
                });
            } catch (IOException | JSONException failure) {
                networkFailure(generation, failure, "Could not load the receipt.");
            }
        });
    }

    private void networkFailure(long generation, Exception failure, String fallback) {
        handler.post(() -> {
            networkBusy = false;
            if (generation != connectionGeneration) return;
            setConnected(failure instanceof IOException ? failure.getMessage() : fallback);
            handler.removeCallbacks(pollTask);
            handler.postDelayed(pollTask, POLL_INTERVAL);
        });
    }

    private void acknowledgeLive(String id) {
        JSONObject order = activeOrder(id);
        if (order == null || !isNew(order) || !preparingId.isEmpty()
                || getLivePrintStatus(prefs, id).isEmpty()) return;
        String code = prefs.getString(CODE, "");
        preparingId = id;
        prefs.edit().putString(LIVE_PREPARING, id).apply();
        network.execute(() -> {
            try {
                KitchenConnection.prepare(code, id);
                handler.post(() -> {
                    preparingId = "";
                    try {
                        order.put("kitchen_status", "PREPARING");
                        publishOrders(activeOrders);
                    } catch (JSONException invalid) {
                        setConnected("Refreshing order status…");
                    }
                    prefs.edit().remove(LIVE_PREPARING).apply();
                    poll();
                });
            } catch (IOException | JSONException failure) {
                handler.post(() -> {
                    preparingId = "";
                    prefs.edit().remove(LIVE_PREPARING).apply();
                    setConnected(failure instanceof IOException ? failure.getMessage() : "Could not update order.");
                    handler.removeCallbacks(pollTask);
                    handler.postDelayed(pollTask, 2_000);
                });
            }
        });
    }

    static String getLivePrintStatus(SharedPreferences prefs, String id) {
        String status = prefs.getString(LIVE_RESULT_PREFIX + id, "");
        if (SENDING.equals(status) && !id.equals(prefs.getString(LIVE_PRINTING, ""))) return CHECK_PAPER;
        return status;
    }

    private void setConnected(String message) {
        if (!message.equals(prefs.getString(CONNECTED, ""))) prefs.edit().putString(CONNECTED, message).apply();
    }

    private boolean alarmNeeded() {
        return prefs.getBoolean(LIVE, false) ? hasNewOrder() : NEW.equals(prefs.getString(STATE, ""));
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
        if (live) message = hasNewOrder() ? "New website order" : "Watching for paid website orders";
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
        String id = websiteOrder == null ? "" : websiteOrder.optString("id");
        String statusKey = !remoteJob.isEmpty() ? "dashboard_receipt_status" : websiteOrder == null ? PRINT : LIVE_RESULT_PREFIX + id;
        String detailKey = !remoteJob.isEmpty() ? "dashboard_receipt_detail" : websiteOrder == null ? PRINT_DETAIL : LIVE_DETAIL_PREFIX + id;
        String address = prefs.getString(PRINTER, "");
        if (address.isEmpty()) {
            prefs.edit().putString(statusKey, FAILED)
                .putString(detailKey, "Choose the paired Xprinter first.").commit();
            finishRemotePrint(FAILED);
            if (websiteOrder != null) handler.post(pollTask);
            else finishIfIdle();
            return;
        }
        long number = prefs.getLong(ORDER, 0);
        SharedPreferences.Editor sending = prefs.edit().putString(statusKey, SENDING).remove(detailKey);
        if (websiteOrder != null) sending.putString(LIVE_PRINTING, id);
        if (!sending.commit()) {
            prefs.edit().putString(statusKey, FAILED).remove(LIVE_PRINTING).apply();
            finishRemotePrint(FAILED);
            if (websiteOrder != null) handler.post(pollTask);
            else finishIfIdle();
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
                String assetName = "fox.png";
                try (InputStream asset = getAssets().open(assetName)) {
                    receipt = WebsiteReceipt.render(asset, websiteOrder == null ? WebsiteReceipt.testOrder(number) : websiteOrder);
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
                                    Thread.sleep(165);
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
                prefs.edit().putString(statusKey, status).putString(detailKey, message)
                    .remove(LIVE_PRINTING).commit();
                printBusy = false;
                finishRemotePrint(status);
                if (websiteOrder != null) poll();
                else finishIfIdle();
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
        prefs.edit().remove(LIVE_PRINTING).remove(LIVE_PREPARING).commit();
        super.onDestroy();
    }

    @Override public IBinder onBind(Intent intent) { return null; }
}
