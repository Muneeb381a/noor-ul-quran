package com.noorulquran.app;

import android.content.Context;
import android.content.SharedPreferences;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

// Receives what the home screen widget should show: the coming prayer times and the ayah of the day
@CapacitorPlugin(name = "WidgetBridge")
public class WidgetBridgePlugin extends Plugin {

    @PluginMethod
    public void update(PluginCall call) {
        JSObject data = call.getData();
        SharedPreferences prefs = getContext().getSharedPreferences(NoorWidgetProvider.PREFS, Context.MODE_PRIVATE);
        prefs.edit().putString(NoorWidgetProvider.KEY_DATA, data.toString()).apply();
        NoorWidgetProvider.refreshAll(getContext());
        call.resolve();
    }
}
