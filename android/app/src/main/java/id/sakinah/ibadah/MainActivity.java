package id.sakinah.ibadah;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(SakinahAdzanPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
