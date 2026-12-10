package com.hishamwahba.weatherapp;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.util.Log;
import android.widget.RemoteViews;

import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Home-screen widget: shows the last city's current temperature, condition and
 * high/low. It never asks for location; it uses the city the app already saved
 * and refreshes from Open-Meteo (same free API as the website).
 */
public class WeatherWidgetProvider extends AppWidgetProvider {
    private static final String TAG = "WeatherApp";
    static final String ACTION_REFRESH = "com.hishamwahba.weatherapp.WIDGET_REFRESH";
    private static final ExecutorService EXECUTOR = Executors.newSingleThreadExecutor();

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] appWidgetIds) {
        render(context, manager, appWidgetIds);
        refresh(context);
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        if (intent != null && ACTION_REFRESH.equals(intent.getAction())) {
            refresh(context);
        }
    }

    /** Re-renders the cached snapshot, then fetches fresh weather in the background. */
    static void refresh(Context context) {
        final Context app = context.getApplicationContext();
        renderAll(app);
        EXECUTOR.execute(() -> {
            try {
                if (!Prefs.hasCity(app)) return;
                double lat = Prefs.latitude(app);
                double lon = Prefs.longitude(app);
                String url = "https://api.open-meteo.com/v1/forecast?latitude=" + lat
                        + "&longitude=" + lon
                        + "&current=temperature_2m,weather_code,is_day"
                        + "&daily=temperature_2m_max,temperature_2m_min"
                        + "&timezone=auto&forecast_days=1";
                JSONObject json = new JSONObject(fetch(url));
                JSONObject current = json.optJSONObject("current");
                if (current == null) return;

                double temp = current.optDouble("temperature_2m", Double.NaN);
                int code = current.optInt("weather_code", -1);
                boolean isDay = current.optInt("is_day", 1) == 1;
                double high = dailyValue(json, "temperature_2m_max");
                double low = dailyValue(json, "temperature_2m_min");
                String highText = Double.isFinite(high) ? String.valueOf(Math.round(high)) : "--";
                String lowText = Double.isFinite(low) ? String.valueOf(Math.round(low)) : "--";
                updateFromWeather(app, temp, code, isDay, Prefs.city(app), highText, lowText, false);
            } catch (Throwable t) {
                Log.w(TAG, "Widget refresh failed", t);
            }
        });
    }

    /** Stores a snapshot and repaints every widget instance. */
    static void updateFromWeather(Context context, double temp, int code, boolean isDay,
                                  String city, String high, String low, boolean arabic) {
        try {
            JSONObject data = new JSONObject();
            data.put("temp", temp);
            data.put("code", code);
            data.put("isDay", isDay);
            data.put("city", city == null ? "" : city);
            data.put("high", high == null ? "--" : high);
            data.put("low", low == null ? "--" : low);
            data.put("updated", System.currentTimeMillis());
            Prefs.setWidgetCache(context, data.toString());
            renderAll(context.getApplicationContext());
        } catch (Throwable t) {
            Log.w(TAG, "Could not store widget snapshot", t);
        }
    }

    private static void renderAll(Context context) {
        try {
            AppWidgetManager manager = AppWidgetManager.getInstance(context);
            int[] ids = manager.getAppWidgetIds(
                    new android.content.ComponentName(context, WeatherWidgetProvider.class));
            render(context, manager, ids);
        } catch (Throwable t) {
            Log.w(TAG, "Could not update widget", t);
        }
    }

    private static void render(Context context, AppWidgetManager manager, int[] ids) {
        if (ids == null || ids.length == 0) return;
        JSONObject data = readCache(context);
        boolean arabic = "ar".equals(Prefs.language(context));
        for (int id : ids) {
            RemoteViews views = buildViews(context, data, arabic);
            try {
                manager.updateAppWidget(id, views);
            } catch (Throwable t) {
                Log.w(TAG, "Could not paint widget", t);
            }
        }
    }

    private static RemoteViews buildViews(Context context, JSONObject data, boolean arabic) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_weather);
        double temp = data == null ? Double.NaN : data.optDouble("temp", Double.NaN);
        int code = data == null ? -1 : data.optInt("code", -1);
        boolean isDay = data == null || data.optBoolean("isDay", true);
        String city = data == null ? "" : data.optString("city", "");
        String high = data == null ? "--" : data.optString("high", "--");
        String low = data == null ? "--" : data.optString("low", "--");
        long updated = data == null ? 0 : data.optLong("updated", 0);

        String tempText = Double.isFinite(temp) ? Math.round(temp) + "°" : "--°";
        String place = city.isEmpty() ? (arabic ? "تطبيق الطقس" : "Weather") : city;

        views.setTextViewText(R.id.widgetCity, place);
        views.setTextViewText(R.id.widgetTemp, tempText);
        views.setTextViewText(R.id.widgetCond, WeatherWorker.conditionText(code, arabic));
        views.setTextViewText(R.id.widgetRange,
                arabic ? "ع " + high + "° · ص " + low + "°" : "H " + high + "° · L " + low + "°");
        views.setTextViewText(R.id.widgetUpdated, updated > 0
                ? (arabic ? "آخر تحديث " : "Updated ") + clock(updated)
                : (arabic ? "افتح التطبيق للتحديث" : "Open the app to update"));
        views.setImageViewResource(R.id.widgetIcon, WeatherWorker.iconFor(code, isDay));

        Intent open = new Intent(context, MainActivity.class);
        open.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent openPending = PendingIntent.getActivity(context, 0, open,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        views.setOnClickPendingIntent(R.id.widgetRoot, openPending);

        Intent refresh = new Intent(context, WeatherWidgetProvider.class);
        refresh.setAction(ACTION_REFRESH);
        PendingIntent refreshPending = PendingIntent.getBroadcast(context, 1, refresh,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        views.setOnClickPendingIntent(R.id.widgetRefresh, refreshPending);
        return views;
    }

    private static JSONObject readCache(Context context) {
        try {
            String raw = Prefs.widgetCache(context);
            if (raw != null && !raw.trim().isEmpty()) return new JSONObject(raw);
        } catch (Throwable ignored) {
        }
        return null;
    }

    private static String clock(long millis) {
        try {
            return new SimpleDateFormat("h:mm a", Locale.US).format(new Date(millis));
        } catch (Throwable t) {
            return "";
        }
    }

    private static double dailyValue(JSONObject json, String field) {
        JSONObject daily = json.optJSONObject("daily");
        if (daily == null) return Double.NaN;
        org.json.JSONArray values = daily.optJSONArray(field);
        if (values == null || values.length() == 0) return Double.NaN;
        Object value = values.opt(0);
        if (value == null || JSONObject.NULL.equals(value)) return Double.NaN;
        try {
            return value instanceof Number
                    ? ((Number) value).doubleValue()
                    : Double.parseDouble(String.valueOf(value));
        } catch (NumberFormatException ignored) {
            return Double.NaN;
        }
    }

    private static String fetch(String urlString) throws Exception {
        HttpURLConnection connection = (HttpURLConnection) new URL(urlString).openConnection();
        connection.setConnectTimeout(10000);
        connection.setReadTimeout(10000);
        connection.setRequestProperty("User-Agent", "WeatherApp-Android");
        try {
            int status = connection.getResponseCode();
            if (status != HttpURLConnection.HTTP_OK) throw new java.io.IOException("HTTP " + status);
            StringBuilder text = new StringBuilder();
            try (BufferedReader reader = new BufferedReader(
                    new InputStreamReader(connection.getInputStream(), StandardCharsets.UTF_8))) {
                String line;
                while ((line = reader.readLine()) != null) text.append(line).append('\n');
            }
            return text.toString();
        } finally {
            connection.disconnect();
        }
    }
}
