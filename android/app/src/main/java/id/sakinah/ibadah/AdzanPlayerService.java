package id.sakinah.ibadah;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.os.Build;
import android.os.IBinder;
import androidx.core.app.NotificationCompat;

public class AdzanPlayerService extends Service {
    public static final String ACTION_PLAY = "id.sakinah.ibadah.ACTION_PLAY_ADZAN";
    public static final String ACTION_STOP = "id.sakinah.ibadah.ACTION_STOP_ADZAN";
    private static final String CHANNEL_ID = "sakinah_adzan_playback_v1";
    private static final int FOREGROUND_NOTIF_ID = 4401;

    private MediaPlayer mediaPlayer;

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && ACTION_STOP.equals(intent.getAction())) {
            stopAdzanAndService(true);
            return START_NOT_STICKY;
        }

        String title = intent != null && intent.getStringExtra("title") != null
            ? intent.getStringExtra("title")
            : "Waktu Sholat Telah Tiba";
        String body = intent != null && intent.getStringExtra("body") != null
            ? intent.getStringExtra("body")
            : "Sakinah — Pengingat Sholat";

        ensureChannel();
        Notification notif = buildNotification(title, body, true);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(
                FOREGROUND_NOTIF_ID,
                notif,
                ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK
            );
        } else {
            startForeground(FOREGROUND_NOTIF_ID, notif);
        }

        startMediaPlayback(title, body);
        return START_NOT_STICKY;
    }

    private void startMediaPlayback(String title, String body) {
        releasePlayer();
        try {
            mediaPlayer = MediaPlayer.create(this, R.raw.adzan);
            if (mediaPlayer == null) {
                stopAdzanAndService(false);
                return;
            }
            AudioAttributes attrs = new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_ALARM)
                .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                .build();
            mediaPlayer.setAudioAttributes(attrs);
            mediaPlayer.setLooping(false);
            mediaPlayer.setOnCompletionListener(mp -> {
                NotificationManager nm = getSystemService(NotificationManager.class);
                if (nm != null) {
                    nm.notify(FOREGROUND_NOTIF_ID, buildNotification(title, body, false));
                }
                stopAdzanAndService(false);
            });
            mediaPlayer.setOnErrorListener((mp, what, extra) -> {
                stopAdzanAndService(false);
                return true;
            });
            mediaPlayer.start();
        } catch (Exception e) {
            stopAdzanAndService(false);
        }
    }

    private void stopAdzanAndService(boolean removeNotification) {
        releasePlayer();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            stopForeground(removeNotification ? STOP_FOREGROUND_REMOVE : STOP_FOREGROUND_DETACH);
        } else {
            stopForeground(removeNotification);
        }
        stopSelf();
    }

    private void releasePlayer() {
        if (mediaPlayer != null) {
            try {
                if (mediaPlayer.isPlaying()) {
                    mediaPlayer.stop();
                }
            } catch (Exception ignored) {
            }
            try {
                mediaPlayer.release();
            } catch (Exception ignored) {
            }
            mediaPlayer = null;
        }
    }

    private void ensureChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationManager nm = getSystemService(NotificationManager.class);
            if (nm == null) return;
            NotificationChannel existing = nm.getNotificationChannel(CHANNEL_ID);
            if (existing == null) {
                NotificationChannel ch = new NotificationChannel(
                    CHANNEL_ID,
                    "Suara Adzan Sholat",
                    NotificationManager.IMPORTANCE_HIGH
                );
                ch.setDescription("Menampilkan notifikasi saat suara adzan berkumandang");
                ch.setSound(null, null); // MediaPlayer plays R.raw.adzan directly
                ch.enableVibration(true);
                ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
                nm.createNotificationChannel(ch);
            }
        }
    }

    private Notification buildNotification(String title, String body, boolean withStopAction) {
        Intent openIntent = new Intent(this, MainActivity.class);
        openIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent openPending = PendingIntent.getActivity(
            this,
            0,
            openIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        Intent stopIntent = new Intent(this, AdzanPlayerService.class);
        stopIntent.setAction(ACTION_STOP);
        PendingIntent stopPending = PendingIntent.getService(
            this,
            1,
            stopIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        NotificationCompat.Builder builder = new NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_stat_sakinah)
            .setContentTitle(title)
            .setContentText(body)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setContentIntent(openPending)
            .setAutoCancel(!withStopAction)
            .setOngoing(withStopAction)
            .setDeleteIntent(stopPending);

        if (withStopAction) {
            builder.addAction(
                android.R.drawable.ic_media_pause,
                "Hentikan Adzan",
                stopPending
            );
        }

        return builder.build();
    }

    @Override
    public void onDestroy() {
        releasePlayer();
        super.onDestroy();
    }
}
