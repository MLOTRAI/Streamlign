package app.streamlign.tv;

import android.content.Context;
import android.content.SharedPreferences;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * A page for phones in the same home, with which this television is controlled. Open only while the app is on the screen and
 * the viewer has switched it on. The page itself holds nothing; what it asks for is answered only with the word that is
 * part of the address shown on the television (after the #, so it is never sent as part of an address).
 */
final class Remote {
    interface Page { void visit(String id, String data); }

    private static final int PORT = 47814, MOST = 20_000;
    private static final String SIGNS = "23456789abcdefghjkmnpqrstvwxyz";
    private static final Map<String, CompletableFuture<String>> answers = new ConcurrentHashMap<>();
    private static final AtomicInteger visits = new AtomicInteger();
    private static Remote now;

    private final ServerSocket door = new ServerSocket();
    private final ExecutorService hands = Executors.newFixedThreadPool(6);
    private final AtomicInteger wrong = new AtomicInteger();
    private final Page page;
    private final String word;
    private final byte[] html;

    private Remote(Page p, String w, byte[] h) throws IOException {
        page = p;
        word = w;
        html = h;
        door.setReuseAddress(true);
        door.bind(new InetSocketAddress(PORT));
    }

    private static SharedPreferences kept(Context c) { return c.getSharedPreferences("remote", Context.MODE_PRIVATE); }

    static boolean wanted(Context c) { return kept(c).getBoolean("on", false); }

    /** Gives the address for the phone, or "" when there is no home network. */
    static synchronized String open(Context c, Page p) {
        close();
        try {
            byte[] me = Transfer.address();
            if (me == null) return "";
            String w = kept(c).getString("word", null);
            if (w == null) {
                StringBuilder s = new StringBuilder();
                SecureRandom r = new SecureRandom();
                for (int i = 0; i < 10; i++) s.append(SIGNS.charAt(r.nextInt(SIGNS.length())));
                w = s.toString();
            }
            kept(c).edit().putBoolean("on", true).putString("word", w).apply();
            ByteArrayOutputStream all = new ByteArrayOutputStream();
            try (InputStream in = c.getAssets().open("web/phone-remote.html")) { byte[] b = new byte[16384]; for (int n; (n = in.read(b)) > 0; ) all.write(b, 0, n); }
            now = new Remote(p, w, all.toByteArray());
            new Thread(now::wait_).start();
            return "http://" + (me[0] & 255) + "." + (me[1] & 255) + "." + (me[2] & 255) + "." + (me[3] & 255) + ":" + PORT + "/#" + w;
        } catch (IOException e) { return ""; }
    }

    /** Off for good: phones that knew the word do not know the next one. */
    static synchronized void forget(Context c) { close(); kept(c).edit().clear().apply(); }

    static synchronized void close() {
        if (now == null) return;
        try { now.door.close(); } catch (IOException ignored) { }
        now.hands.shutdownNow();
        now = null;
    }

    static void answer(String id, String text) { CompletableFuture<String> a = answers.remove(id); if (a != null) a.complete(text); }

    private void wait_() {
        while (!door.isClosed() && wrong.get() < 40) {
            try {
                Socket s = door.accept();
                hands.execute(() -> { try (Socket t = s) { serve(t); } catch (Exception ignored) { } });
            } catch (Exception ignored) { }
        }
        try { door.close(); } catch (IOException ignored) { }
    }

    private void serve(Socket s) throws Exception {
        s.setSoTimeout(6000);
        InputStream in = s.getInputStream();
        ByteArrayOutputStream head = new ByteArrayOutputStream();
        for (int c, end = 0; end < 4; ) {
            if ((c = in.read()) < 0 || head.size() > 8000) return;
            head.write(c);
            end = c == (end % 2 == 0 ? '\r' : '\n') ? end + 1 : c == '\r' ? 1 : 0;
        }
        String[] lines = head.toString("ISO-8859-1").split("\r\n");
        if (lines[0].startsWith("GET / ")) { say(s, "200 OK", "text/html; charset=utf-8", html); return; }
        if (!lines[0].startsWith("POST /do ")) { say(s, "404 Not found", "text/plain", new byte[0]); return; }
        String told = "";
        int size = 0;
        for (String l : lines) {
            String k = l.toLowerCase(java.util.Locale.ROOT);
            if (k.startsWith("x-code:")) told = k.substring(7).trim();
            if (k.startsWith("content-length:")) size = Integer.parseInt(k.substring(15).trim());
        }
        if (!MessageDigest.isEqual(told.getBytes(StandardCharsets.UTF_8), word.getBytes(StandardCharsets.UTF_8))) { wrong.incrementAndGet(); say(s, "403 Forbidden", "application/json", "{}".getBytes()); return; }
        if (size < 0 || size > MOST) { say(s, "413 Too long", "application/json", "{}".getBytes()); return; }
        byte[] body = new byte[size];
        for (int at = 0, n; at < size; at += n) if ((n = in.read(body, at, size - at)) < 0) return;
        String id = String.valueOf(visits.incrementAndGet());
        CompletableFuture<String> a = new CompletableFuture<>();
        answers.put(id, a);
        page.visit(id, new String(body, StandardCharsets.UTF_8));
        try { say(s, "200 OK", "application/json", a.get(8, TimeUnit.SECONDS).getBytes(StandardCharsets.UTF_8)); }
        catch (java.util.concurrent.TimeoutException e) { answers.remove(id); say(s, "500 Error", "application/json", "{}".getBytes()); }
    }

    private static void say(Socket s, String status, String type, byte[] b) throws IOException {
        s.getOutputStream().write(("HTTP/1.1 " + status + "\r\nContent-Type: " + type + "\r\nConnection: close\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\nX-Frame-Options: DENY\r\nReferrer-Policy: no-referrer\r\nContent-Length: " + b.length + "\r\n\r\n").getBytes(StandardCharsets.UTF_8));
        s.getOutputStream().write(b);
        s.getOutputStream().flush();
    }
}
