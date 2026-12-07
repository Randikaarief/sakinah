package id.sakinah.ibadah;

import android.content.Intent;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "SakinahAdzan")
public class SakinahAdzanPlugin extends Plugin {
    @PluginMethod
    public void schedulePrayers(PluginCall call) {
        JSArray alarms = call.getArray("alarms");
        if (alarms == null) {
            alarms = new JSArray();
        }
        AdzanScheduler.scheduleAlarms(getContext(), alarms);
        JSObject ret = new JSObject();
        ret.put("scheduled", alarms.length());
        call.resolve(ret);
    }

    @PluginMethod
    public void cancelAll(PluginCall call) {
        AdzanScheduler.cancelAll(getContext());
        call.resolve();
    }

    @PluginMethod
    public void playTestAdzan(PluginCall call) {
        String title = call.getString("title", "Uji Adzan — Sakinah");
        String body = call.getString("body", "Suara adzan akan berbunyi seperti ini saat waktu sholat tiba.");
        String soundMode = call.getString("soundMode", "adzan");

        Intent broadcast = new Intent(getContext(), AdzanAlarmReceiver.class);
        broadcast.putExtra("id", 9998);
        broadcast.putExtra("title", title);
        broadcast.putExtra("body", body);
        broadcast.putExtra("soundMode", soundMode);
        getContext().sendBroadcast(broadcast);
        call.resolve();
    }

    @PluginMethod
    public void stopAdzan(PluginCall call) {
        Intent svc = new Intent(getContext(), AdzanPlayerService.class);
        svc.setAction(AdzanPlayerService.ACTION_STOP);
        ContextCompat.startForegroundService(getContext(), svc);
        call.resolve();
    }
}
