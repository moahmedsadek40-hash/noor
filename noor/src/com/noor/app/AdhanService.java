package com.noor.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;

/** Plays the adhan on the alarm audio stream, so it is heard even when the phone is on silent. */
public class AdhanService extends Service {
    public static final String ACTION_STOP = "noor.stopadhan";
    static final String CHANNEL = "adhan_play";
    static final int NOTIF_ID = 2101;

    MediaPlayer mp;
    PowerManager.WakeLock wl;

    @Override public IBinder onBind(Intent i) { return null; }

    @Override public int onStartCommand(Intent in, int flags, int startId) {
        if (in != null && ACTION_STOP.equals(in.getAction())) {
            stopSelf();
            return START_NOT_STICKY;
        }
        int voice = in == null ? 1 : in.getIntExtra("voice", 1);
        String title = in == null ? "الأذان" : in.getStringExtra("title");
        if (title == null) title = "الأذان";
        try { startForeground(NOTIF_ID, notif(title)); } catch (Throwable t) { }
        play(voice);
        return START_NOT_STICKY;
    }

    Notification notif(String title) {
        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel(CHANNEL, "تشغيل الأذان", NotificationManager.IMPORTANCE_LOW);
            ch.setSound(null, null);
            ch.enableVibration(false);
            nm.createNotificationChannel(ch);
        }
        Intent stop = new Intent(this, AdhanService.class).setAction(ACTION_STOP);
        PendingIntent ps = PendingIntent.getService(this, 2102, stop, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Intent open = new Intent(this, MainActivity.class);
        PendingIntent po = PendingIntent.getActivity(this, 2103, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CHANNEL) : new Notification.Builder(this);
        b.setSmallIcon(R.drawable.ic_stat).setContentTitle(title).setContentText("حيّ على الصلاة")
            .setContentIntent(po).setOngoing(true).addAction(new Notification.Action.Builder(null, "إيقاف", ps).build());
        return b.build();
    }

    void play(int voice) {
        try {
            stopPlayback();
            int id = getResources().getIdentifier("adhan_" + voice, "raw", getPackageName());
            if (id == 0) id = getResources().getIdentifier("adhan_1", "raw", getPackageName());
            if (id == 0) { stopSelf(); return; }
            AudioAttributes aa = new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_ALARM)
                .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                .build();
            mp = new MediaPlayer();
            mp.setAudioAttributes(aa);
            mp.setLooping(false);
            mp.setDataSource(this, Uri.parse("android.resource://" + getPackageName() + "/" + id));
            mp.prepare();
            mp.setOnCompletionListener(new MediaPlayer.OnCompletionListener() {
                @Override public void onCompletion(MediaPlayer m) { stopSelf(); }
            });
            mp.setOnErrorListener(new MediaPlayer.OnErrorListener() {
                @Override public boolean onError(MediaPlayer m, int what, int extra) { stopSelf(); return true; }
            });
            PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
            wl = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "noor:adhan");
            wl.acquire(20 * 60 * 1000L);
            mp.start();
        } catch (Throwable t) {
            stopSelf();
        }
    }

    void stopPlayback() {
        try { if (mp != null) { mp.reset(); mp.release(); } } catch (Throwable t) { }
        mp = null;
        try { if (wl != null && wl.isHeld()) wl.release(); } catch (Throwable t) { }
        wl = null;
    }

    @Override public void onDestroy() {
        stopPlayback();
        try { stopForeground(true); } catch (Throwable t) { }
        super.onDestroy();
    }
}
