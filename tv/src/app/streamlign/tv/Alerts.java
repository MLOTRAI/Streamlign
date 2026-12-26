package app.streamlign.tv;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/** Looks about every quarter of an hour, while the app is closed, whether a followed channel went on air. Only when the viewer asked for it. */
public class Alerts extends JobService {
    private static final int JOB = 1;
    static volatile boolean open;            // the app is on the screen and tells by itself
    private volatile boolean stopped;

    private static SharedPreferences kept(Context c) { return c.getSharedPreferences("alerts", MODE_PRIVATE); }

    /** what: {on, logins: [], text: "{name} is live now", title, agent, live: {login: stream}} */
    static void set(Context c, String what) throws Exception {
        JSONObject j = new JSONObject(what);
        kept(c).edit().putString("what", what).putString("live", j.getJSONObject("live").toString()).apply();
        JobScheduler s = c.getSystemService(JobScheduler.class);
        if (!j.getBoolean("on")) { s.cancel(JOB); return; }
        if (s.getPendingJob(JOB) == null) s.schedule(new JobInfo.Builder(JOB, new ComponentName(c, Alerts.class)).setPeriodic(15 * 60000).setPersisted(true).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).build());
    }

    @Override
    public boolean onStartJob(JobParameters p) {
        if (open) return false;
        new Thread(() -> { try { look(); } catch (Exception ignored) { } jobFinished(p, false); }).start();
        return true;
    }

    @Override
    public boolean onStopJob(JobParameters p) { stopped = true; return false; }

    private void look() throws Exception {
        JSONObject what = new JSONObject(kept(this).getString("what", "{}")), before = new JSONObject(kept(this).getString("live", "{}"));
        JSONArray logins = what.getJSONArray("logins");
        for (int i = 0; i < logins.length() && i < 60 && !stopped && !open; i++) {
            String login = logins.getString(i);
            if (!login.matches("[\\w-]{2,40}")) continue;
            try {
                JSONObject c = channel(login, what.optString("agent")), live = c.optJSONObject("livestream");
                String id = live == null || !live.optBoolean("is_live", true) ? "" : live.optString("id");
                boolean fresh = !id.isEmpty() && before.has(login) && !id.equals(before.optString(login));
                before.put(login, id);
                if (fresh) tell(login, what.optString("text").replace("{name}", c.optJSONObject("user") == null ? login : c.getJSONObject("user").optString("username", login)), live.optString("session_title"), what.optString("title"));
            } catch (Exception ignored) { }          // this one again next time
        }
        kept(this).edit().putString("live", before.toString()).apply();
    }

    private static JSONObject channel(String login, String agent) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL("https://kick.com/api/v2/channels/" + login).openConnection();
        c.setConnectTimeout(12000);
        c.setReadTimeout(15000);
        c.setRequestProperty("User-Agent", agent);
        c.setRequestProperty("Accept", "application/json");
        try (InputStream in = c.getInputStream()) {
            ByteArrayOutputStream all = new ByteArrayOutputStream();
            byte[] part = new byte[16384];
            for (int n; (n = in.read(part)) >= 0 && all.size() < 3_000_000; ) all.write(part, 0, n);
            return new JSONObject(all.toString("UTF-8"));
        }
    }

    private void tell(String login, String title, String text, String name) {
        NotificationManager m = getSystemService(NotificationManager.class);
        m.createNotificationChannel(new NotificationChannel("live", name.isEmpty() ? "Streamlign" : name, NotificationManager.IMPORTANCE_HIGH));
        Intent go = new Intent(Intent.ACTION_VIEW, Uri.parse("https://kick.com/" + login), this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        m.notify(login.hashCode(), new Notification.Builder(this, "live").setSmallIcon(R_ICON(this)).setContentTitle(title).setContentText(text).setAutoCancel(true)
            .setContentIntent(PendingIntent.getActivity(this, login.hashCode(), go, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT)).build());
    }

    private static int R_ICON(Context c) { return c.getResources().getIdentifier("icon", "drawable", c.getPackageName()); }
}
