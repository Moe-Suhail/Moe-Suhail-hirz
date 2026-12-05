package com.mohamedadil.hirz;

import android.graphics.Color;
import android.os.Build;
import android.view.Window;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

// Keeps the status and navigation bars in the app's own light or dark colours,
// even when the app theme differs from the phone's.
@CapacitorPlugin(name = "Bars")
public class BarsPlugin extends Plugin {

    @PluginMethod
    public void set(PluginCall call) {
        boolean dark = Boolean.TRUE.equals(call.getBoolean("dark", false));
        String color = call.getString("color", dark ? "#1c2623" : "#f4f0e8");
        getActivity().runOnUiThread(() -> {
            Window window = getActivity().getWindow();
            int c = Color.parseColor(color);
            if (Build.VERSION.SDK_INT < 35) {
                window.setStatusBarColor(c);
                window.setNavigationBarColor(c);
            }
            getBridge().getWebView().setBackgroundColor(c);
            WindowInsetsControllerCompat controller = new WindowInsetsControllerCompat(window, window.getDecorView());
            controller.setAppearanceLightStatusBars(!dark);
            controller.setAppearanceLightNavigationBars(!dark);
            call.resolve();
        });
    }
}
