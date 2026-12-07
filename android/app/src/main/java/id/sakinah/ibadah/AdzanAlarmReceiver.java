package id.sakinah.ibadah;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import androidx.core.content.ContextCompat;

public class AdzanAlarmReceiver extends BroadcastReceiver {
    private static final String CHIME_CHANNEL_ID = "sakinah_chime_v1";
    private static final String SILENT_CHANNEL_ID = "sakinah_silent_v1";

    @Override
    public void onReceive(Context context, Intent intent) {
        int id = intent.getIntExtra("id", 3001);
        String title = intent.getStringExtra("title");
        String body = intent.getStringExtra("body");
        String soundMode = intent.getStringExtra("soundMode");

        if (title == null) title = "Waktu Sholat Telah Tiba";
        if (body == null) body = "Sakinah — Platform Ibadah Digital";
        if (soundMode == null) soundMode = "adzan";

        if ("adzan".equals(soundMode)) {
            Intent svc = new Intent(context, AdzanPlayerService.class);
            svc.setAction(AdzanPlayerService.ACTION_PLAY);
            svc.putExtra("title", title);
            svc.putExtra("body", body);
            ContextCompat.startForegroundService(context, svc);
            return;
        }

        boolean isSilent = "silent".equals(soundMode);
        String channelId = isSilent ? SILENT_CHANNEL_ID : CHIME_CHANNEL_ID;
        NotificationManager nm = context.getSystemService(NotificationManager.class);
        if (nm == null) return;

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            if (nm.getNotificationChannel(channelId) == null) {
                NotificationChannel ch = new NotificationChannel(
                    channelId,
                    isSilent ? "Pengingat Sholat (Hening)" : "Pengingat Sholat (Nada)",
                    isSilent ? NotificationManager.IMPORTANCE_DEFAULT : NotificationManager.IMPORTANCE_HIGH
                );
                if (isSilent) {
                    ch.setSound(null, null);
                }
                ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
                nm.createNotificationChannel(ch);
            }
        }

        Intent openIntent = new Intent(context, MainActivity.class);
        openIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent openPending = PendingIntent.getActivity(
            context,
            id,
            openIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        Notification notif = new NotificationCompat.Builder(context, channelId)
            .setSmallIcon(R.drawable.ic_stat_sakinah)
            .setContentTitle(title)
            .setContentText(body)
            .setPriority(isSilent ? NotificationCompat.PRIORITY_DEFAULT : NotificationCompat.PRIORITY_HIGH)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setContentIntent(openPending)
            .setAutoCancel(true)
            .build();

        nm.notify(id, notif);
    }
}
