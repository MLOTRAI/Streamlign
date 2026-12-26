package app.streamlign.tv;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.NetworkInterface;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Collections;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.TimeUnit;

/**
 * Lets the program on the computer hand over follows and settings, or fetch them. Open only while the page shows its code.
 * The code holds this device's address and a word made for this one visit; without the word nothing is answered.
 */
final class Transfer {
    interface Page { void visit(String id, String data); }

    private static final int PORT = 47813, MOST = 2_000_000;
    private static final String SIGNS = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
    private static Transfer now;

    private final ServerSocket door = new ServerSocket();
    private final Page page;
    private final String word;
    private CompletableFuture<String> answer;
    private int visits, wrong;

    private Transfer(Page p, int secret) throws IOException {
        page = p;
        word = String.format("%07x", secret);
        door.setReuseAddress(true);
        door.bind(new InetSocketAddress(PORT));
    }

    /** Opens the door and gives the code, or "" when there is no home network. */
    static synchronized String open(Page p) {
        close();
        try {
            byte[] me = address();
            if (me == null) return "";
            int secret = new SecureRandom().nextInt(1 << 28);
            now = new Transfer(p, secret);
            new Thread(now::wait_).start();
            long n = 0;
            for (byte b : me) n = n << 8 | (b & 255);
            n = n << 28 | secret;
            StringBuilder s = new StringBuilder();
            for (int i = 11; i >= 0; i--) { s.append(SIGNS.charAt((int) (n >> (5 * i) & 31))); if (i == 8 || i == 4) s.append('-'); }
            return s.toString();
        } catch (IOException e) { return ""; }
    }

    static synchronized void close() {
        if (now == null) return;
        try { now.door.close(); } catch (IOException ignored) { }
        now = null;
    }

    static synchronized void answer(String id, String text) {
        if (now != null && now.answer != null && id.equals(String.valueOf(now.visits))) now.answer.complete(text);
    }

    private static byte[] address() throws IOException {
        byte[] other = null;
        for (NetworkInterface n : Collections.list(NetworkInterface.getNetworkInterfaces())) {
            if (!n.isUp() || n.isLoopback()) continue;
            for (InetAddress a : Collections.list(n.getInetAddresses())) {
                if (!(a instanceof Inet4Address) || !a.isSiteLocalAddress()) continue;
                if (n.getName().startsWith("wlan") || n.getName().startsWith("eth")) return a.getAddress();
                other = a.getAddress();
            }
        }
        return other;
    }

    private void wait_() {
        while (!door.isClosed() && wrong < 5) {
            try (Socket s = door.accept()) { serve(s); } catch (Exception ignored) { }
        }
        try { door.close(); } catch (IOException ignored) { }
    }

    private void serve(Socket s) throws Exception {
        s.setSoTimeout(10000);
        InputStream in = s.getInputStream();
        ByteArrayOutputStream head = new ByteArrayOutputStream();
        for (int c, end = 0; end < 4; ) {
            if ((c = in.read()) < 0 || head.size() > 8000) return;
            head.write(c);
            end = c == (end % 2 == 0 ? '\r' : '\n') ? end + 1 : c == '\r' ? 1 : 0;
        }
        String[] lines = head.toString("ISO-8859-1").split("\r\n");
        String told = "";
        int size = 0;
        for (String l : lines) {
            String k = l.toLowerCase(java.util.Locale.ROOT);
            if (k.startsWith("x-code:")) told = k.substring(7).trim();
            if (k.startsWith("content-length:")) size = Integer.parseInt(k.substring(15).trim());
        }
        if (!MessageDigest.isEqual(told.getBytes(StandardCharsets.UTF_8), word.getBytes(StandardCharsets.UTF_8))) { wrong++; say(s, "403 Forbidden", "{}"); return; }
        if (size < 0 || size > MOST) { say(s, "413 Too long", "{}"); return; }
        byte[] body = new byte[size];
        for (int at = 0, n; at < size; at += n) if ((n = in.read(body, at, size - at)) < 0) return;
        CompletableFuture<String> a = new CompletableFuture<>();
        String id;
        synchronized (Transfer.class) { answer = a; id = String.valueOf(++visits); }
        page.visit(id, new String(body, StandardCharsets.UTF_8));
        String text;
        try { text = a.get(80, TimeUnit.SECONDS); } catch (Exception e) { say(s, "500 Error", "{}"); return; }
        say(s, "200 OK", text);
    }

    private static void say(Socket s, String status, String text) throws IOException {
        byte[] b = text.getBytes(StandardCharsets.UTF_8);
        s.getOutputStream().write(("HTTP/1.1 " + status + "\r\nContent-Type: application/json\r\nConnection: close\r\nContent-Length: " + b.length + "\r\n\r\n").getBytes(StandardCharsets.UTF_8));
        s.getOutputStream().write(b);
        s.getOutputStream().flush();
    }
}
