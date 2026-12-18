package com.noorulquran.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.text.format.DateFormat;
import android.widget.RemoteViews;
import java.util.Date;
import org.json.JSONArray;
import org.json.JSONObject;

// Home screen widget: the next prayer with its time, and the ayah of the day. Tapping it opens the app.
public class NoorWidgetProvider extends AppWidgetProvider {
    static final String PREFS = "noor_widget";
    static final String KEY_DATA = "data";

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        for (int id : ids) manager.updateAppWidget(id, build(context));
        scheduleRefresh(context);
    }

    static void refreshAll(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, NoorWidgetProvider.class));
        for (int id : ids) manager.updateAppWidget(id, build(context));
        if (ids.length > 0) scheduleRefresh(context);
    }

    private static JSONObject load(Context context) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        try {
            String raw = prefs.getString(KEY_DATA, null);
            return raw == null ? null : new JSONObject(raw);
        } catch (Exception e) {
            return null;
        }
    }

    // The first prayer that has not passed yet; its label and time
    private static JSONObject nextPrayer(JSONObject data) {
        if (data == null) return null;
        JSONArray times = data.optJSONArray("times");
        if (times == null) return null;
        long now = System.currentTimeMillis();
        for (int i = 0; i < times.length(); i++) {
            JSONObject item = times.optJSONObject(i);
            if (item != null && item.optLong("at") > now) return item;
        }
        return null;
    }

    static RemoteViews build(Context context) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_noor);
        JSONObject data = load(context);
        JSONObject next = nextPrayer(data);

        if (next != null) {
            long at = next.optLong("at");
            long minutes = Math.max(0, (at - System.currentTimeMillis()) / 60000);
            String time = DateFormat.getTimeFormat(context).format(new Date(at));
            views.setTextViewText(R.id.widget_title, data.optString("title", "Next prayer"));
            views.setTextViewText(R.id.widget_prayer, next.optString("label"));
            views.setTextViewText(R.id.widget_time, time);
            String template = data.optString("leftTemplate", "in {{h}}h {{m}}m");
            String left = template.replace("{{h}}", String.valueOf(minutes / 60)).replace("{{m}}", String.valueOf(minutes % 60));
            views.setTextViewText(R.id.widget_left, left);
        } else {
            views.setTextViewText(R.id.widget_title, "NoorulQuran");
            views.setTextViewText(R.id.widget_prayer, data != null ? data.optString("openApp", "Open the app") : "Open the app");
            views.setTextViewText(R.id.widget_time, "");
            views.setTextViewText(R.id.widget_left, "");
        }
        String ayah = data == null ? "" : data.optString("ayah", "");
        views.setTextViewText(R.id.widget_ayah, ayah);
        views.setTextViewText(R.id.widget_ref, data == null ? "" : data.optString("ref", ""));

        Intent launch = context.getPackageManager().getLaunchIntentForPackage(context.getPackageName());
        if (launch != null) {
            PendingIntent open = PendingIntent.getActivity(context, 0, launch, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            views.setOnClickPendingIntent(R.id.widget_root, open);
        }
        return views;
    }

    // Refresh a minute after the next prayer time, so the widget moves on to the following prayer
    static void scheduleRefresh(Context context) {
        JSONObject next = nextPrayer(load(context));
        AlarmManager alarms = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarms == null) return;
        Intent intent = new Intent(context, NoorWidgetProvider.class).setAction(AppWidgetManager.ACTION_APPWIDGET_UPDATE);
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        intent.putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, manager.getAppWidgetIds(new ComponentName(context, NoorWidgetProvider.class)));
        PendingIntent pending = PendingIntent.getBroadcast(context, 1, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        if (next == null) { alarms.cancel(pending); return; }
        alarms.setAndAllowWhileIdle(AlarmManager.RTC, next.optLong("at") + 60000, pending);
    }

    @Override
    public void onDisabled(Context context) {
        AlarmManager alarms = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        Intent intent = new Intent(context, NoorWidgetProvider.class).setAction(AppWidgetManager.ACTION_APPWIDGET_UPDATE);
        PendingIntent pending = PendingIntent.getBroadcast(context, 1, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        if (alarms != null) alarms.cancel(pending);
    }
}
