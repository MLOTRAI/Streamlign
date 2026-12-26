package app.streamlign.tv;

import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.DataInputStream;
import java.io.EOFException;
import java.io.IOException;
import java.io.OutputStream;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.Base64;

import javax.net.ssl.SSLParameters;
import javax.net.ssl.SSLSocket;
import javax.net.ssl.SSLSocketFactory;

/** A small WebSocket (RFC 6455) for text messages. A page's own one names the page's address, which Kick's chat server turns away. */
final class Wire {
    interface Ear { void on(String kind, String text); }

    private static final int MOST = 4 << 20;
    private final SecureRandom random = new SecureRandom();
    private SSLSocket socket;
    private OutputStream out;
    private volatile boolean closed;

    /** Connects and reads until the connection ends. Always finishes with one "close". */
    void run(URI at, String agent, Ear ear) {
        String why = "";
        try {
            SSLSocket s = (SSLSocket) SSLSocketFactory.getDefault().createSocket();
            synchronized (this) { if (closed) { s.close(); return; } socket = s; }
            s.connect(new java.net.InetSocketAddress(at.getHost(), 443), 12000);
            SSLParameters p = s.getSSLParameters();
            p.setEndpointIdentificationAlgorithm("HTTPS");
            s.setSSLParameters(p);
            s.setSoTimeout(90000);
            s.startHandshake();
            byte[] key = new byte[16];
            random.nextBytes(key);
            out = s.getOutputStream();
            out.write(("GET " + at.getRawPath() + (at.getRawQuery() == null ? "" : "?" + at.getRawQuery()) + " HTTP/1.1\r\nHost: " + at.getHost() + "\r\nUser-Agent: " + agent
                + "\r\nConnection: Upgrade\r\nUpgrade: websocket\r\nSec-WebSocket-Version: 13\r\nSec-WebSocket-Key: " + Base64.getEncoder().encodeToString(key) + "\r\n\r\n").getBytes(StandardCharsets.US_ASCII));
            out.flush();
            DataInputStream in = new DataInputStream(new BufferedInputStream(s.getInputStream(), 32768));
            String first = line(in);
            for (String x = first; !x.isEmpty(); ) x = line(in);
            if (!first.startsWith("HTTP/1.1 101")) throw new IOException(first);
            ear.on("open", "");
            read(in, ear);
        } catch (Exception e) { why = String.valueOf(e.getMessage()); }
        close();
        ear.on("close", why);
    }

    private static String line(DataInputStream in) throws IOException {
        StringBuilder b = new StringBuilder();
        for (int c; (c = in.read()) != '\n'; ) {
            if (c < 0 || b.length() > 16000) throw new EOFException();
            if (c != '\r') b.append((char) c);
        }
        return b.toString();
    }

    private void read(DataInputStream in, Ear ear) throws IOException {
        ByteArrayOutputStream all = new ByteArrayOutputStream();
        while (!closed) {
            int head = in.readUnsignedByte(), kind = head & 15, size = in.readUnsignedByte() & 127;
            long n = size == 126 ? in.readUnsignedShort() : size == 127 ? in.readLong() : size;
            if (n < 0 || n + all.size() > MOST) throw new IOException("Too large");
            byte[] data = new byte[(int) n];
            in.readFully(data);
            if (kind == 8) return;
            if (kind == 9) { send(10, data); continue; }
            if (kind == 10) continue;
            all.write(data);
            if ((head & 128) != 0) { ear.on("message", all.toString("UTF-8")); all.reset(); }
        }
    }

    void send(String text) {
        try { send(1, text.getBytes(StandardCharsets.UTF_8)); } catch (IOException e) { close(); }
    }

    private synchronized void send(int kind, byte[] data) throws IOException {
        if (out == null || closed) return;
        ByteArrayOutputStream b = new ByteArrayOutputStream();
        b.write(128 | kind);
        if (data.length < 126) b.write(128 | data.length);
        else if (data.length < 65536) { b.write(128 | 126); b.write(data.length >> 8); b.write(data.length); }
        else { b.write(128 | 127); for (int i = 56; i >= 0; i -= 8) b.write((int) ((long) data.length >> i)); }
        byte[] mask = new byte[4];
        random.nextBytes(mask);
        b.write(mask);
        for (int i = 0; i < data.length; i++) b.write(data[i] ^ mask[i & 3]);
        out.write(b.toByteArray());
        out.flush();
    }

    void close() {
        synchronized (this) { closed = true; }
        try { if (socket != null) socket.close(); } catch (IOException ignored) { }
    }
}
