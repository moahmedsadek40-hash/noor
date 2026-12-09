package com.noor.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;
import org.json.JSONArray;
import org.json.JSONObject;
import java.util.Calendar;

public class Scheduler {
    static final int ADHAN_COUNT = 10;
    static JSONObject cfg(Context c) {
        try {
            String s = c.getSharedPreferences("noor", Context.MODE_PRIVATE).getString("cfg", null);
            return s == null ? null : new JSONObject(s);
        } catch (Exception e) { return null; }
    }

    static void ensureChannels(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        NotificationChannel d = new NotificationChannel("dhikr", "تذكير بالأذكار", NotificationManager.IMPORTANCE_DEFAULT);
        d.setDescription("إشعار ذكر بشكل دوري");
        nm.createNotificationChannel(d);
        for (int i = 1; i <= ADHAN_COUNT; i++) {
            int id = c.getResources().getIdentifier("adhan_" + i, "raw", c.getPackageName());
            NotificationChannel ch = new NotificationChannel("adhan_v2_" + i, "الأذان - الصوت " + i, NotificationManager.IMPORTANCE_HIGH);
            AudioAttributes aa = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build();
            ch.setSound(Uri.parse("android.resource://" + c.getPackageName() + "/" + id), aa);
            nm.createNotificationChannel(ch);
            try { nm.deleteNotificationChannel("adhan_" + i); } catch (Throwable t) { }
        }
        NotificationChannel tr = new NotificationChannel("track", "متابعة الصلوات", NotificationManager.IMPORTANCE_DEFAULT);
        tr.setDescription("تذكير بعد كل صلاة");
        nm.createNotificationChannel(tr);
        NotificationChannel ap = new NotificationChannel(AdhanService.CHANNEL, "تشغيل الأذان", NotificationManager.IMPORTANCE_LOW);
        ap.setSound(null, null);
        ap.enableVibration(false);
        nm.createNotificationChannel(ap);
    }

    static PendingIntent pi(Context c, int code, String type, int extra) {
        Intent i = new Intent(c, AlarmReceiver.class);
        i.setAction("noor." + type);
        i.putExtra("type", type);
        i.putExtra("i", extra);
        return PendingIntent.getBroadcast(c, code, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static void setAlarm(Context c, long at, PendingIntent p) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        int sdk = Build.VERSION.SDK_INT;
        try {
            if (sdk < 23) am.setExact(AlarmManager.RTC_WAKEUP, at, p);
            else if (sdk < 31 || am.canScheduleExactAlarms()) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p);
            else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p);
        } catch (SecurityException e) {
            try {
                if (sdk >= 23) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p);
                else am.set(AlarmManager.RTC_WAKEUP, at, p);
            } catch (Throwable t) { }
        } catch (Throwable t) { }
    }

    /** Alarm-clock alarms survive Doze and battery savers far better than exact alarms. */
    static void setAlarmClock(Context c, long at, PendingIntent p) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        try {
            Intent show = new Intent(c, MainActivity.class);
            PendingIntent ps = PendingIntent.getActivity(c, 3, show, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            am.setAlarmClock(new AlarmManager.AlarmClockInfo(at, ps), p);
        } catch (Throwable t) {
            setAlarm(c, at, p);
        }
    }

    static void rescheduleAll(Context c) {
        ensureChannels(c);
        scheduleDhikr(c);
        scheduleAdhan(c);
        scheduleTrackers(c);
    }

    static void scheduleDhikr(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        am.cancel(pi(c, 1, "dhikr", 0));
        try {
            JSONObject cfg = cfg(c);
            if (cfg == null) return;
            JSONObject d = cfg.optJSONObject("dhikr");
            if (d == null || !d.optBoolean("on")) return;
            int step = Math.max(15, d.optInt("intervalMin", 60));
            int start = d.optInt("startMin", 8 * 60);
            int end = d.optInt("endMin", 22 * 60);
            long now = System.currentTimeMillis();
            long best = -1;
            for (int day = 0; day <= 1 && best < 0; day++) {
                for (int m = start; m <= end; m += step) {
                    Calendar cal = Calendar.getInstance();
                    cal.add(Calendar.DAY_OF_YEAR, day);
                    cal.set(Calendar.HOUR_OF_DAY, m / 60);
                    cal.set(Calendar.MINUTE, m % 60);
                    cal.set(Calendar.SECOND, 0);
                    cal.set(Calendar.MILLISECOND, 0);
                    if (cal.getTimeInMillis() > now + 1000) { best = cal.getTimeInMillis(); break; }
                }
            }
            if (best > 0) setAlarm(c, best, pi(c, 1, "dhikr", 0));
        } catch (Exception e) { }
    }

    static void scheduleAdhan(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        am.cancel(pi(c, 2, "adhan", 0));
        try {
            JSONObject cfg = cfg(c);
            if (cfg == null) return;
            JSONArray t = cfg.optJSONArray("adhanTimes");
            if (t == null) return;
            long now = System.currentTimeMillis();
            long best = -1; int bi = -1;
            for (int i = 0; i < t.length(); i++) {
                long at = t.getJSONObject(i).getLong("t");
                if (at > now + 2000 && (best < 0 || at < best)) { best = at; bi = i; }
            }
            if (best > 0) setAlarmClock(c, best, pi(c, 2, "adhan", bi));
        } catch (Exception e) { }
    }

    static Notification.Builder builder(Context c, String channel, Uri sound) {
        if (Build.VERSION.SDK_INT >= 26) return new Notification.Builder(c, channel);
        Notification.Builder b = new Notification.Builder(c).setPriority(sound != null ? Notification.PRIORITY_HIGH : Notification.PRIORITY_DEFAULT);
        if (sound != null) b.setSound(sound); else b.setDefaults(Notification.DEFAULT_SOUND);
        return b;
    }

    static PendingIntent open(Context c) {
        Intent i = new Intent(c, MainActivity.class);
        return PendingIntent.getActivity(c, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static void showDhikr(Context c, String text) {
        try {
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            Notification.Builder b = builder(c, "dhikr", null)
                .setSmallIcon(R.drawable.ic_stat).setContentTitle("نور")
                .setContentText(text).setStyle(new Notification.BigTextStyle().bigText(text))
                .setContentIntent(open(c)).setAutoCancel(true);
            nm.notify(1001, b.build());
        } catch (Throwable t) { }
    }

    /** Plays the adhan through the alarm stream; falls back to a notification if that is refused. */
    static void playAdhan(Context c, String title, int voice) {
        if (voice < 1 || voice > ADHAN_COUNT) voice = 1;
        Intent i = new Intent(c, AdhanService.class);
        i.putExtra("voice", voice);
        i.putExtra("title", title);
        try {
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i);
            else c.startService(i);
        } catch (Throwable t) {
            showAdhanNotification(c, title, voice);
        }
    }

    static void showAdhanNotification(Context c, String title, int voice) {
        try {
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            if (voice < 1 || voice > 8) voice = 1;
            int rid = c.getResources().getIdentifier("adhan_" + voice, "raw", c.getPackageName());
            Notification.Builder b = builder(c, "adhan_v2_" + voice, Uri.parse("android.resource://" + c.getPackageName() + "/" + rid))
                .setSmallIcon(R.drawable.ic_stat).setContentTitle(title)
                .setContentText("حيّ على الصلاة")
                .setContentIntent(open(c)).setAutoCancel(true).setCategory(Notification.CATEGORY_ALARM);
            nm.notify(2001, b.build());
        } catch (Throwable t) { }
    }


    // ---------------- prayer tracking ----------------
    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("noor", Context.MODE_PRIVATE); }

    static JSONObject prayed(Context c) {
        try {
            String s = prefs(c).getString("pray", null);
            return s == null ? new JSONObject() : new JSONObject(s);
        } catch (Throwable t) { return new JSONObject(); }
    }

    static void markPrayed(Context c, String date, String key, boolean done) {
        if (date == null || key == null) return;
        try {
            JSONObject all = prayed(c);
            JSONObject day = all.optJSONObject(date);
            if (day == null) day = new JSONObject();
            if (done) day.put(key, 1); else day.remove(key);
            all.put(date, day);
            prefs(c).edit().putString("pray", all.toString()).apply();
        } catch (Throwable t) { }
    }

    static PendingIntent trackPi(Context c, int code, String k, String n, String d) {
        Intent i = new Intent(c, AlarmReceiver.class);
        i.setAction("noor.track");
        i.putExtra("type", "track");
        if (k != null) {
            i.putExtra("k", k);
            i.putExtra("n", n);
            i.putExtra("d", d);
        }
        return PendingIntent.getBroadcast(c, code, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static void scheduleTrackers(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        for (int i = 0; i < 10; i++) { try { am.cancel(trackPi(c, 40 + i, null, null, null)); } catch (Throwable t) { } }
        try {
            JSONObject cfg = cfg(c);
            if (cfg == null) return;
            JSONArray tr = cfg.optJSONArray("trackTimes");
            if (tr == null) return;
            long now = System.currentTimeMillis();
            int code = 40;
            for (int i = 0; i < tr.length() && code < 50; i++) {
                JSONObject o = tr.optJSONObject(i);
                if (o == null) continue;
                long at = o.optLong("t", 0);
                if (at <= now + 5000) continue;
                setAlarm(c, at, trackPi(c, code++, o.optString("k"), o.optString("n"), o.optString("d")));
            }
        } catch (Throwable t) { }
    }

    static void showTrack(Context c, String k, String n, String d) {
        try {
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            Intent mi = new Intent(c, AlarmReceiver.class);
            mi.setAction("noor.mark");
            mi.putExtra("type", "mark");
            mi.putExtra("k", k);
            mi.putExtra("d", d);
            int rc = 60 + Math.abs((k == null ? "x" : k).hashCode()) % 20;
            PendingIntent mp = PendingIntent.getBroadcast(c, rc, mi, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            Notification.Action act = new Notification.Action.Builder(
                    android.graphics.drawable.Icon.createWithResource(c, R.drawable.ic_stat), "صليت", mp).build();
            Notification.Builder b = builder(c, "track", null)
                .setSmallIcon(R.drawable.ic_stat)
                .setContentTitle("متابعة الصلاة")
                .setContentText("هل صليت " + n + "؟ اضغط «صليت» لو خلصتها")
                .setContentIntent(open(c)).setAutoCancel(true).addAction(act);
            nm.notify(3001, b.build());
        } catch (Throwable t) { }
    }

    static boolean canExact(Context c) {
        if (Build.VERSION.SDK_INT < 31) return true;
        try {
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            return am.canScheduleExactAlarms();
        } catch (Throwable t) { return false; }
    }

    static boolean ignoringBattery(Context c) {
        if (Build.VERSION.SDK_INT < 23) return true;
        try {
            PowerManager pm = (PowerManager) c.getSystemService(Context.POWER_SERVICE);
            return pm.isIgnoringBatteryOptimizations(c.getPackageName());
        } catch (Throwable t) { return false; }
    }
}
