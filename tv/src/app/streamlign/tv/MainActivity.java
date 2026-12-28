package app.streamlign.tv;

import android.app.Activity;
import android.net.Uri;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.regex.Pattern;

/**
 * One full-screen page kept inside the app. The page may only read from the servers listed in {@link #allowed}:
 *   https://tv.streamlign.invalid/...      files of the app
 *   video and pictures of Kick             fetched here, because those servers do not let pages of others read them
 * Everything else the page wants from Kick it asks for through {@link Bridge#ask}, which works on threads of its own.
 */
public class MainActivity extends Activity {
    private static final String HOME = "tv.streamlign.invalid";
    /** On the page of one recording only its address is wanted, and that comes long before the end. */
    private static final Pattern RECORDING = Pattern.compile("/[^/]+/videos/[0-9a-f-]{36}"), ADDRESS = Pattern.compile("/media\\\\?/hls\\\\?/master\\.m3u8");
    /** Rooms for watching with friends: only their encrypted notes go there. */
    private static final Pattern ROOM = Pattern.compile("/streamlign-[0-9a-f]{40}");
    private final ExecutorService workers = Executors.newFixedThreadPool(12);
    private final Map<String, Wire> wires = new java.util.concurrent.ConcurrentHashMap<>();
    private final ExecutorService writer = Executors.newSingleThreadExecutor();
    private WebView web;
    private String agent;
    /** A phone or tablet: held in the hand, turned, and touched. */
    private boolean phone, wide;

    static boolean allowed(Uri u) {
        String h = u.getHost();
        if ("https".equals(u.getScheme()) && "api.github.com".equals(h)) return String.valueOf(u.getPath()).startsWith(Update.REPO);
        if ("https".equals(u.getScheme()) && "ntfy.sh".equals(h)) return ROOM.matcher(String.valueOf(u.getPath())).matches();
        return "https".equals(u.getScheme()) && h != null && (h.equals("kick.com") || h.endsWith(".kick.com") || h.endsWith(".live-video.net") || h.equals("7tv.io") || h.equals("api.betterttv.net") || h.equals("api.frankerfacez.com"));
    }

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        phone = !getPreferences(MODE_PRIVATE).getBoolean("tv", false) && getPackageManager().hasSystemFeature("android.hardware.touchscreen") && !getPackageManager().hasSystemFeature("android.software.leanback") && ((android.app.UiModeManager) getSystemService(UI_MODE_SERVICE)).getCurrentModeType() != android.content.res.Configuration.UI_MODE_TYPE_TELEVISION
            || debug() && getIntent().getBooleanExtra("phone", false);
        if (!phone) { setRequestedOrientation(android.content.pm.ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE); getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); }
        opened = getIntent().getDataString();
        open();
    }

    /** An address of Kick that this app was asked to show, until the page has taken it. */
    private volatile String opened;

    @Override
    protected void onNewIntent(android.content.Intent i) {
        super.onNewIntent(i);
        if (i.getDataString() == null) return;
        opened = i.getDataString();
        web.evaluateJavascript("window.tvOpen && tvOpen()", null);
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] names, int[] given) {
        web.evaluateJavascript("window.tvAllowed && tvAllowed(" + (given.length > 0 && given[0] == 0) + ")", null);
    }

    private boolean debug() { return (getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0; }

    private void remoteVisit(String id, String text) {
        String call = "window.tvRemote ? tvRemote('" + id + "'," + org.json.JSONObject.quote(text) + ") : Device.remoteAnswer('" + id + "','{}')";
        web.post(() -> web.evaluateJavascript(call, null));
    }

    private void open() {
        web = new WebView(this);
        web.setBackgroundColor(0xff0b0d10);
        WebSettings s = web.getSettings();
        agent = s.getUserAgentString();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(true);
        WebView.setWebContentsDebuggingEnabled(debug());
        // when memory runs out the system may end the page, which then begins again, rather than take the television down with it
        if (!phone) web.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_BOUND, false);
        web.addJavascriptInterface(new Bridge(), "Device");
        web.setWebViewClient(new Client());
        android.widget.FrameLayout room = new android.widget.FrameLayout(this);
        room.setBackgroundColor(0xff0b0d10);
        room.addView(web);
        // on a phone the page stays clear of the clock, the camera, the bar below and the keyboard
        if (phone) room.setOnApplyWindowInsetsListener((v, in) -> {
            if (android.os.Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets i = in.getInsets((wide ? 0 : android.view.WindowInsets.Type.systemBars() | android.view.WindowInsets.Type.displayCutout()) | android.view.WindowInsets.Type.ime());
                v.setPadding(i.left, i.top, i.right, i.bottom);
            } else v.setPadding(in.getSystemWindowInsetLeft(), in.getSystemWindowInsetTop(), in.getSystemWindowInsetRight(), in.getSystemWindowInsetBottom());
            return in;
        });
        setContentView(room);
        web.requestFocus();
        fullScreen();
        web.loadUrl("https://" + HOME + "/index.html");
    }

    @SuppressWarnings("deprecation")
    private void fullScreen() {
        if (phone && !wide) { web.setSystemUiVisibility(View.SYSTEM_UI_FLAG_VISIBLE); return; }
        web.setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }

    @Override
    public void onWindowFocusChanged(boolean has) { super.onWindowFocusChanged(has); if (has && web != null) fullScreen(); }

    @Override
    protected void onPause() { super.onPause(); Alerts.open = false; Transfer.close(); Remote.close(); web.evaluateJavascript("window.tvHidden && tvHidden()", null); web.onPause(); }

    @Override
    protected void onResume() { super.onResume(); Alerts.open = true; web.onResume(); if (Remote.wanted(this)) Remote.open(this, this::remoteVisit); }

    @Override
    protected void onDestroy() { workers.shutdownNow(); writer.shutdownNow(); cut(); if (voice != null) voice.shutdown(); web.destroy(); super.onDestroy(); }

    @Override
    @SuppressWarnings("deprecation")
    public void onTrimMemory(int level) {
        super.onTrimMemory(level);
        if (web != null && (level == TRIM_MEMORY_RUNNING_LOW || level == TRIM_MEMORY_RUNNING_CRITICAL)) web.evaluateJavascript("window.tvMemory && tvMemory()", null);
    }

    // keys that a page does not receive by itself
    @Override
    public boolean dispatchKeyEvent(KeyEvent e) {
        // some boxes for televisions call themselves tablets; only a remote control has this key
        if (phone && e.getKeyCode() == KeyEvent.KEYCODE_DPAD_CENTER) {
            if (e.getAction() == KeyEvent.ACTION_UP) { getPreferences(MODE_PRIVATE).edit().putBoolean("tv", true).apply(); getIntent().removeExtra("phone"); recreate(); }
            return true;
        }
        String name = null;
        switch (e.getKeyCode()) {
            case KeyEvent.KEYCODE_BACK: name = "Back"; break;
            case KeyEvent.KEYCODE_MENU: name = "Menu"; break;
            case KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE: case KeyEvent.KEYCODE_MEDIA_PLAY: case KeyEvent.KEYCODE_MEDIA_PAUSE: name = "Play"; break;
            case KeyEvent.KEYCODE_MEDIA_REWIND: name = "Rewind"; break;
            case KeyEvent.KEYCODE_MEDIA_FAST_FORWARD: name = "Forward"; break;
        }
        if (name == null) return super.dispatchKeyEvent(e);
        if (e.getAction() == KeyEvent.ACTION_DOWN) {
            web.evaluateJavascript("window.tvKey ? tvKey('" + name + "') : false", used -> { if ("false".equals(used)) finish(); });
        }
        return true;
    }

    private android.speech.tts.TextToSpeech voice;
    private boolean voiceReady;

    private void cut() { for (Wire w : wires.values()) new Thread(w::close).start(); wires.clear(); }

    private final class Bridge {
        /** Opens a chat connection. What happens on it goes to tvWire(id, "open" | "message" | "close", text). */
        @JavascriptInterface
        public void wire(String id, String url) {
            Uri u = Uri.parse(url.replaceFirst("^wss:", "https:"));
            Wire w = new Wire();
            wires.put(id, w);
            Wire.Ear ear = (kind, text) -> {
                if (kind.equals("close")) wires.remove(id, w);
                String call = "tvWire(" + org.json.JSONObject.quote(id) + ",'" + kind + "'," + org.json.JSONObject.quote(text) + ")";
                web.post(() -> web.evaluateJavascript(call, null));
            };
            if (allowed(u)) new Thread(() -> w.run(java.net.URI.create(u.toString()), agent, ear)).start(); else ear.on("close", "This address is not allowed");
        }

        @JavascriptInterface
        public void wireSend(String id, String text) { writer.execute(() -> { Wire w = wires.get(id); if (w != null) w.send(text); }); }

        @JavascriptInterface
        public void wireClose(String id) { writer.execute(() -> { Wire w = wires.get(id); if (w != null) w.close(); }); }

        // false: the television may show its screen saver or switch off
        @JavascriptInterface
        public void awake(boolean on) {
            if (on == awake) return;
            awake = on;
            runOnUiThread(() -> { if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); });
        }
        private volatile boolean awake = !phone;

        /** Reads a text aloud; an empty one stops the voice. */
        @JavascriptInterface
        public void speak(String text, String lang) {
            runOnUiThread(() -> {
                if (text.isEmpty()) { if (voice != null) voice.stop(); return; }
                if (voice == null) voice = new android.speech.tts.TextToSpeech(MainActivity.this, ok -> voiceReady = ok == android.speech.tts.TextToSpeech.SUCCESS);
                if (!voiceReady) return;
                voice.setLanguage(java.util.Locale.forLanguageTag(lang));
                voice.speak(text, android.speech.tts.TextToSpeech.QUEUE_ADD, null, "chat");
            });
        }

        @JavascriptInterface
        public String opened() { String o = opened; opened = null; return o == null ? "" : o; }

        /** What to watch for while the app is closed, see {@link Alerts#set}. */
        @JavascriptInterface
        public void alerts(String what) {
            try { Alerts.set(MainActivity.this, new org.json.JSONObject(what).put("agent", agent).toString()); } catch (Exception ignored) { }
        }

        /** Asks the viewer whether notices may be shown; the answer goes to tvAllowed(yes). */
        @JavascriptInterface
        public void allowNotices() {
            runOnUiThread(() -> {
                if (android.os.Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != android.content.pm.PackageManager.PERMISSION_GRANTED) requestPermissions(new String[] { "android.permission.POST_NOTIFICATIONS" }, 1);
                else web.evaluateJavascript("window.tvAllowed && tvAllowed(true)", null);
            });
        }

        /** Gives the code for the computer. A visit goes to tvTransfer(id, text), its answer comes back through transferAnswer. */
        @JavascriptInterface
        public String transferOpen() {
            return Transfer.open((id, text) -> {
                String call = "window.tvTransfer && tvTransfer('" + id + "'," + org.json.JSONObject.quote(text) + ")";
                web.post(() -> web.evaluateJavascript(call, null));
            });
        }

        @JavascriptInterface
        public void transferAnswer(String id, String text) { Transfer.answer(id, text); }

        @JavascriptInterface
        public void transferClose() { Transfer.close(); }

        @JavascriptInterface
        public boolean phone() { return phone; }

        /** The whole screen of a phone for the video, or the page with the clock and the bar of the phone. */
        @JavascriptInterface
        public void wide(boolean on) { if (phone) runOnUiThread(() -> { wide = on; fullScreen(); ((View) web.getParent()).requestApplyInsets(); }); }

        /** Turns the picture of a phone: "flat", "upright", or "" as the phone is held. */
        @JavascriptInterface
        public void turn(String how) {
            if (phone) runOnUiThread(() -> setRequestedOrientation(how.equals("flat") ? android.content.pm.ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE : how.equals("upright") ? android.content.pm.ActivityInfo.SCREEN_ORIENTATION_SENSOR_PORTRAIT : android.content.pm.ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED));
        }

        /** Lets phones of this home control the app and gives the address; a visit goes to tvRemote(id, text), its answer comes back through remoteAnswer. */
        @JavascriptInterface
        public String remoteOpen() { return Remote.open(MainActivity.this, MainActivity.this::remoteVisit); }

        @JavascriptInterface
        public boolean remoteOn() { return Remote.wanted(MainActivity.this); }

        @JavascriptInterface
        public void remoteForget() { Remote.forget(MainActivity.this); }

        @JavascriptInterface
        public void remoteAnswer(String id, String text) { Remote.answer(id, text); }

        /** Puts a picture beside the other pictures of the device and gives its name; empty when that failed. */
        @JavascriptInterface
        public String savePicture(String name, String data) {
            String file = name.replaceAll("[\\\\/:*?\"<>|]", " ") + ".png";
            byte[] picture = android.util.Base64.decode(data, android.util.Base64.DEFAULT);
            try {
                if (android.os.Build.VERSION.SDK_INT < 29) {        // older devices ask for a permission elsewhere, but not in the folder of the app
                    java.io.File to = new java.io.File(getExternalFilesDir(android.os.Environment.DIRECTORY_PICTURES), file);
                    try (java.io.OutputStream out = new java.io.FileOutputStream(to)) { out.write(picture); }
                    return file;
                }
                android.content.ContentValues v = new android.content.ContentValues();
                v.put(android.provider.MediaStore.MediaColumns.DISPLAY_NAME, file);
                v.put(android.provider.MediaStore.MediaColumns.MIME_TYPE, "image/png");
                v.put(android.provider.MediaStore.MediaColumns.RELATIVE_PATH, android.os.Environment.DIRECTORY_PICTURES + "/Streamlign");
                Uri to = getContentResolver().insert(android.provider.MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
                if (to == null) return "";
                try (java.io.OutputStream out = getContentResolver().openOutputStream(to)) { out.write(picture); }
                catch (Exception e) { getContentResolver().delete(to, null, null); return ""; }
                return file;
            } catch (Exception e) { return ""; }
        }

        /** Hands a text to another app of the phone. */
        @JavascriptInterface
        public void share(String text) {
            runOnUiThread(() -> { try { startActivity(android.content.Intent.createChooser(new android.content.Intent(android.content.Intent.ACTION_SEND).setType("text/plain").putExtra(android.content.Intent.EXTRA_TEXT, text), null)); } catch (Exception ignored) { } });
        }

        /** Megabytes of memory: in the device, free now, and the amount at which the system begins to close programs. */
        @JavascriptInterface
        public String memory() {
            android.app.ActivityManager.MemoryInfo m = new android.app.ActivityManager.MemoryInfo();
            ((android.app.ActivityManager) getSystemService(ACTIVITY_SERVICE)).getMemoryInfo(m);
            return "{\"total\":" + (m.totalMem >> 20) + ",\"free\":" + (m.availMem >> 20) + ",\"floor\":" + (m.threshold >> 20) + ",\"low\":" + m.lowMemory + "}";
        }

        @JavascriptInterface
        public String model() { return android.os.Build.MANUFACTURER + " " + android.os.Build.MODEL + ", Android " + android.os.Build.VERSION.RELEASE + ", " + android.os.Build.HARDWARE; }

        @JavascriptInterface
        public String version() {
            try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (Exception e) { return ""; }
        }

        /** Fetches and installs a newer version; tells tvUpdate(phase, percent, text). */
        @JavascriptInterface
        public void update(String url, double size, String sha256) {
            new Thread(() -> Update.run(MainActivity.this, url, (long) size, sha256, (phase, percent, text) -> {
                String call = "window.tvUpdate && tvUpdate('" + phase + "'," + percent + "," + org.json.JSONObject.quote(text) + ")";
                web.post(() -> web.evaluateJavascript(call, null));
            })).start();
        }

        @JavascriptInterface
        public void updateStop() { Update.cancel(); }

        /** Shows the on-screen keyboard for the field that has the focus. */
        @JavascriptInterface
        public void keyboard() {
            web.post(() -> ((android.view.inputmethod.InputMethodManager) getSystemService(INPUT_METHOD_SERVICE)).showSoftInput(web, 0));
        }

        /** Reads an address and hands the answer to tvAnswer(id, status, text); status 0 means it did not arrive. */
        @JavascriptInterface
        public void ask(String id, String url, String send) {
            workers.execute(() -> {
                int code = 0;
                String text = "";
                try {
                    HttpURLConnection c = get(url, send == null ? "GET" : "POST", send);
                    code = c.getResponseCode();
                    text = read(code >= 400 ? c.getErrorStream() : c.getInputStream(), RECORDING.matcher(Uri.parse(url).getPath()).matches() ? ADDRESS : null);
                } catch (Exception e) { code = 0; text = String.valueOf(e.getMessage()); }
                String call = "tvAnswer(" + org.json.JSONObject.quote(id) + "," + code + "," + org.json.JSONObject.quote(text) + ")";
                web.post(() -> web.evaluateJavascript(call, null));
            });
        }
    }

    private final class Client extends WebViewClient {
        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !HOME.equals(r.getUrl().getHost()); }

        @Override
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {      // too little memory: begin again
            cut();
            v.destroy();
            open();
            return true;
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            String host = u.getHost();
            if (host == null) return null;
            if (HOME.equals(host)) return file(u.getPath());
            boolean media = host.endsWith(".live-video.net") || host.endsWith(".kick.com"), picture = String.valueOf(r.getRequestHeaders().get("Accept")).startsWith("image/");
            if (media && !picture && "GET".equals(r.getMethod()) && r.getRequestHeaders().get("Range") == null) return answer(typeOf(u), new Late(() -> body(get(u.toString(), "GET", null))));
            String part = r.getRequestHeaders().get("Range");
            if (host.equals("clips.kick.com") && part != null && String.valueOf(u.getPath()).endsWith(".ts")) {       // a clip is made of pieces of larger files
                WebResourceResponse a = answer(typeOf(u), new Late(() -> { HttpURLConnection c = get(u.toString(), "GET", null); c.setRequestProperty("Range", part); return body(c); }) {
                    @Override public long skip(long n) { return n; }         // the WebView skips to the piece itself, and here it is the first byte already
                });
                a.setStatusCodeAndReasonPhrase(206, "Partial Content");
                return a;
            }
            return null;
        }
    }

    private WebResourceResponse file(String path) {
        try {
            String name = path == null || path.equals("/") ? "index.html" : path.substring(1);
            String type = name.endsWith(".js") ? "text/javascript" : name.endsWith(".css") ? "text/css" : name.endsWith(".png") ? "image/png" : name.endsWith(".woff2") ? "font/woff2" : "text/html";
            InputStream in = getAssets().open("web/" + name);
            if (phone && name.equals("index.html")) in = new ByteArrayInputStream(read(in, null).replace("width=1280", "width=device-width, initial-scale=1").replace("<html ", "<html class=\"phone\" ").getBytes(StandardCharsets.UTF_8));
            return new WebResourceResponse(type, type.startsWith("text") ? "utf-8" : null, in);
        } catch (IOException e) {
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not found", new HashMap<>(), new ByteArrayInputStream(new byte[0]));
        }
    }

    private static String typeOf(Uri u) {
        String p = String.valueOf(u.getPath());
        return p.endsWith(".m3u8") ? "application/vnd.apple.mpegurl" : p.endsWith(".mp4") || p.endsWith(".m4s") ? "video/mp4" : "application/octet-stream";
    }

    private static WebResourceResponse answer(String type, InputStream in) {
        Map<String, String> h = new HashMap<>();
        h.put("Access-Control-Allow-Origin", "*");
        h.put("Cache-Control", type.startsWith("image") ? "max-age=300" : "no-store");
        return new WebResourceResponse(type, type.startsWith("text") ? "utf-8" : null, 200, "OK", h, in);
    }

    private HttpURLConnection get(String url, String method, String send) throws IOException {
        if (!allowed(Uri.parse(url))) throw new IOException("This address is not allowed");
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(12000);
        c.setReadTimeout(20000);
        c.setRequestMethod(method);
        c.setRequestProperty("User-Agent", url.startsWith("https://ntfy.sh/") ? "Streamlign" : agent);
        c.setRequestProperty("Accept", "application/json, */*");
        if (send != null) {
            c.setDoOutput(true);
            c.setRequestProperty("Content-Type", "application/json");
            c.getOutputStream().write(send.getBytes(StandardCharsets.UTF_8));
        }
        return c;
    }

    private static InputStream body(HttpURLConnection c) throws IOException {
        if (c.getResponseCode() >= 400) throw new IOException("Error " + c.getResponseCode());
        return c.getInputStream();
    }

    private static String read(InputStream in, Pattern enough) throws IOException {
        if (in == null) return "";
        ByteArrayOutputStream all = new ByteArrayOutputStream();
        byte[] part = new byte[32768];
        try (InputStream from = in) {
            for (int n; (n = from.read(part)) >= 0; ) {
                all.write(part, 0, n);
                if (enough != null && enough.matcher(all.toString("UTF-8")).find()) break;
            }
        }
        return all.toString("UTF-8");
    }

    private interface Source { InputStream open() throws IOException; }

    /** Opens the connection at the first read, so that slow answers never hold up the other requests of the page. */
    private static class Late extends InputStream {
        private final Source from;
        private InputStream in;
        private boolean closed;

        Late(Source s) { from = s; }

        private InputStream in() throws IOException {
            if (closed) throw new IOException("Closed");
            if (in == null) in = from.open();
            return in;
        }

        @Override public int read() throws IOException { return in().read(); }
        @Override public int read(byte[] b, int at, int n) throws IOException { return in().read(b, at, n); }
        @Override public int available() throws IOException { return in == null ? 0 : in.available(); }
        @Override public void close() throws IOException { closed = true; if (in != null) in.close(); }
    }
}
