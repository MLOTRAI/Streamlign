package app.streamlign.tv;

import android.app.Activity;
import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;

import java.io.File;
import java.io.FileNotFoundException;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.Locale;

/**
 * Fetches a newer version of this app from its own releases and hands it to the installer of Android, which asks the person.
 * As a provider it lends that one file to the installer. Android itself refuses a file that is not signed with the same key.
 */
public final class Update extends ContentProvider {
    interface Ear { void on(String phase, int percent, String text); }

    static final String REPO = "/repos/MLOTRAI/Streamlign/releases/", FILES = "/MLOTRAI/Streamlign/releases/download/";
    private static volatile boolean busy, stop;

    private static File file(Context c) { return new File(c.getCacheDir(), "update.apk"); }

    static void cancel() { stop = true; }

    static void run(Activity a, String url, long size, String sha256, Ear ear) {
        synchronized (Update.class) { if (busy) return; busy = true; stop = false; }
        File to = file(a);
        try {
            Uri u = Uri.parse(url);
            if (!"https".equals(u.getScheme()) || !"github.com".equals(u.getHost()) || !String.valueOf(u.getPath()).startsWith(FILES) || !sha256.matches("[0-9a-f]{64}")) throw new IOException("This address is not allowed");
            HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();       // follows only https to https
            c.setConnectTimeout(15000);
            c.setReadTimeout(30000);
            if (c.getResponseCode() != 200) throw new IOException("Error " + c.getResponseCode());
            MessageDigest sum = MessageDigest.getInstance("SHA-256");
            long got = 0;
            int told = -1;
            try (InputStream in = c.getInputStream(); OutputStream out = new FileOutputStream(to)) {
                byte[] b = new byte[65536];
                for (int n; (n = in.read(b)) >= 0; ) {
                    if (stop) throw new IOException("");
                    got += n;
                    if (got > size) break;
                    out.write(b, 0, n);
                    sum.update(b, 0, n);
                    int percent = (int) (got * 100 / size);
                    if (percent != told) ear.on("downloading", told = percent, "");
                }
            }
            StringBuilder hex = new StringBuilder();
            for (byte x : sum.digest()) hex.append(String.format(Locale.ROOT, "%02x", x));
            if (got != size || !hex.toString().equals(sha256)) throw new IOException("SHA-256");
            Uri lent = Uri.parse("content://" + a.getPackageName() + ".update/Streamlign.apk");
            a.startActivity(new Intent(Intent.ACTION_VIEW).setDataAndType(lent, "application/vnd.android.package-archive").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK));
            ear.on("launching", 100, "");
        } catch (Exception e) {
            to.delete();
            ear.on("error", 0, stop ? "" : String.valueOf(e.getMessage()));
        } finally { busy = false; }
    }

    @Override public boolean onCreate() { return true; }

    @Override
    public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        if (!"r".equals(mode)) throw new FileNotFoundException();
        return ParcelFileDescriptor.open(file(getContext()), ParcelFileDescriptor.MODE_READ_ONLY);
    }

    @Override
    public Cursor query(Uri uri, String[] want, String s, String[] args, String order) {
        MatrixCursor c = new MatrixCursor(new String[] {OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE});
        c.addRow(new Object[] {"Streamlign.apk", file(getContext()).length()});
        return c;
    }

    @Override public String getType(Uri uri) { return "application/vnd.android.package-archive"; }
    @Override public Uri insert(Uri uri, ContentValues v) { return null; }
    @Override public int delete(Uri uri, String s, String[] args) { return 0; }
    @Override public int update(Uri uri, ContentValues v, String s, String[] args) { return 0; }
}
