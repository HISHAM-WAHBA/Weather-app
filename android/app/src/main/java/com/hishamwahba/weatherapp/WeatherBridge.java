package com.hishamwahba.weatherapp;

import android.util.Log;
import android.webkit.JavascriptInterface;

import org.json.JSONObject;

/**
 * Optional bridge exposed to the WebView as window.WeatherBridge.
 * On the Vercel website this object simply does not exist, so the same JS file
 * keeps working there as a no-op.
 */
public class WeatherBridge {
    private static final String TAG = "WeatherApp";
    private final MainActivity activity;

    public WeatherBridge(MainActivity activity) {
        this.activity = activity;
    }

    @JavascriptInterface
    public void saveLastCity(String name, String country, String latitude,
                             String longitude, String language) {
        try {
            double lat = Double.parseDouble(latitude);
            double lon = Double.parseDouble(longitude);
            Prefs.saveCity(activity, name, country, lat, lon, language);
            NotificationScheduler.scheduleNext(activity);
            WeatherWidgetProvider.refresh(activity);
        } catch (Throwable t) {
            Log.w(TAG, "Could not store last city", t);
        }
    }

    /**
     * Lets the page start with the remembered city instead of fetching Cairo and
     * then immediately re-fetching the device location. Returns "" on the
     * website (where this bridge does not exist) and on a fresh install.
     */
    @JavascriptInterface
    public String getLastCity() {
        try {
            if (!Prefs.hasCity(activity)) return "";
            JSONObject city = new JSONObject();
            city.put("latitude", Prefs.latitude(activity));
            city.put("longitude", Prefs.longitude(activity));
            city.put("name", Prefs.city(activity));
            city.put("country", Prefs.country(activity));
            return city.toString();
        } catch (Throwable t) {
            Log.w(TAG, "Could not read last city", t);
            return "";
        }
    }

    @JavascriptInterface
    public boolean getNotificationsEnabled() {
        return Prefs.notificationsEnabled(activity);
    }

    @JavascriptInterface
    public boolean hasNotificationPermission() {
        return activity.hasNotificationPermission();
    }

    @JavascriptInterface
    public void setNotificationsEnabled(final boolean enabled) {
        activity.runOnUiThread(() -> activity.setNotificationsEnabledFromWeb(enabled));
    }

    /** The user's chosen daily notification times, as a JSON array of "HH:mm". */
    @JavascriptInterface
    public String getNotificationTimes() {
        return Prefs.notificationTimes(activity);
    }

    /** Saves the chosen times (JSON array of "HH:mm") and re-arms the alarms. */
    @JavascriptInterface
    public void setNotificationTimes(String json) {
        Prefs.setNotificationTimes(activity, json);
        NotificationScheduler.scheduleNext(activity);
    }

    /** Personal alert thresholds as a JSON object: enabled, heat, rain, wind. */
    @JavascriptInterface
    public String getAlertRules() {
        return Prefs.alertRules(activity);
    }

    @JavascriptInterface
    public void setAlertRules(String json) {
        Prefs.setAlertRules(activity, json);
    }

    /** Writes the home-screen widget so it matches the app without reopening it. */
    @JavascriptInterface
    public void refreshWidget() {
        WeatherWidgetProvider.refresh(activity);
    }

    /** Opens the Android share sheet with the weather summary. */
    @JavascriptInterface
    public void shareText(String title, String text) {
        activity.runOnUiThread(() -> activity.shareFromWeb(title, text));
    }

    /** Current installed version, shown in the settings sheet. */
    @JavascriptInterface
    public String getVersionName() {
        return BuildConfig.VERSION_NAME;
    }

    /** Manual update check triggered from the settings sheet. */
    @JavascriptInterface
    public void checkForUpdates() {
        activity.runOnUiThread(activity::checkForUpdatesFromWeb);
    }
}
