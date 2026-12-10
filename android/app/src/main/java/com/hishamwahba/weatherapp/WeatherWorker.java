package com.hishamwahba.weatherapp;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.util.Log;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

/** Fetches the last city's weather and posts one of the daily notifications. */
final class WeatherWorker {
    private static final String TAG = "WeatherApp";
    private static final String CHANNEL_ID = "weather_daily";

    private WeatherWorker() {
    }

    static void refreshAndNotify(Context context, int hour, int minute) {
        try {
            if (!Prefs.notificationsEnabled(context) || !Prefs.hasCity(context)) return;

            String url = "https://api.open-meteo.com/v1/forecast?latitude="
                    + Prefs.latitude(context) + "&longitude=" + Prefs.longitude(context)
                    + "&current=temperature_2m,weather_code,is_day,wind_speed_10m"
                    + "&daily=temperature_2m_max,temperature_2m_min,"
                    + "precipitation_probability_max,wind_speed_10m_max"
                    + "&timezone=auto&forecast_days=1";
            JSONObject json = new JSONObject(fetch(url));
            JSONObject current = json.optJSONObject("current");
            if (current == null) return;

            double temp = current.optDouble("temperature_2m", Double.NaN);
            int code = current.optInt("weather_code", -1);
            boolean isDay = current.optInt("is_day", 1) == 1;
            double wind = current.optDouble("wind_speed_10m", Double.NaN);
            boolean arabic = "ar".equals(Prefs.language(context));

            String[] highLow = readTodayHighLow(json, String.valueOf(current.optString("time", "")));
            String city = Prefs.city(context);
            String place = city.isEmpty()
                    ? (arabic ? "تطبيق الطقس" : "Weather")
                    : (arabic ? "الطقس في " + city : "Weather in " + city);
            String title = place + " · " + slotLabel(hour, minute, arabic);
            String tempText = Double.isNaN(temp) ? "--°" : Math.round(temp) + "°";
            String condition = conditionText(code, arabic);
            String range = arabic
                    ? "العظمى " + highLow[0] + "° · الصغرى " + highLow[1] + "°"
                    : "High " + highLow[0] + "° · Low " + highLow[1] + "°";
            String nowLabel = arabic ? "الآن" : "Now";
            String summary = tempText + " · " + condition + " · " + range;
            String bigText = nowLabel + ": " + tempText + " · " + condition + "\n" + range;

            String alerts = alertLines(context, json, temp, wind, arabic);
            if (!alerts.isEmpty()) bigText += "\n" + alerts;

            // Distinct IDs keep all daily notifications visible instead of replacing each other.
            postNotification(context, title, summary, bigText, iconFor(code, isDay), 1000 + hour * 60 + minute);

            // Keep the home-screen widget in sync with the freshest data.
            WeatherWidgetProvider.updateFromWeather(context, temp, code, isDay, city,
                    highLow[0], highLow[1], arabic);
        } catch (Throwable t) {
            // A failed fetch must not retry endlessly — the next slot will try again.
            Log.w(TAG, "Weather notification fetch failed", t);
        }
    }

    /** Builds the extra warning lines from the user's personal alert thresholds. */
    private static String alertLines(Context context, JSONObject json, double temp, double wind,
                                     boolean arabic) {
        try {
            String raw = Prefs.alertRules(context);
            if (raw == null || raw.trim().isEmpty()) return "";
            JSONObject rules = new JSONObject(raw);
            if (!rules.optBoolean("enabled", true)) return "";

            double heat = rules.optDouble("heat", 38);
            double rainLimit = rules.optDouble("rain", 60);
            double windLimit = rules.optDouble("wind", 35);
            double rain = dailyMax(json, "precipitation_probability_max");

            List<String> lines = new ArrayList<>();
            if (Double.isFinite(temp) && temp >= heat) {
                lines.add(arabic
                        ? "🔥 تنبيه حر: أعلى من حدك (" + Math.round(heat) + "°س)"
                        : "🔥 Heat alert: above your " + Math.round(heat) + "°C limit");
            }
            if (Double.isFinite(rain) && rain >= rainLimit) {
                lines.add(arabic
                        ? "🌧️ تنبيه مطر: احتمال " + Math.round(rain) + "%"
                        : "🌧️ Rain alert: " + Math.round(rain) + "% chance");
            }
            if (Double.isFinite(wind) && wind >= windLimit) {
                lines.add(arabic
                        ? "💨 تنبيه رياح: " + Math.round(wind) + " كم/س"
                        : "💨 Wind alert: " + Math.round(wind) + " km/h");
            }
            StringBuilder joined = new StringBuilder();
            for (int i = 0; i < lines.size(); i++) {
                if (i > 0) joined.append('\n');
                joined.append(lines.get(i));
            }
            return joined.toString();
        } catch (Throwable t) {
            return "";
        }
    }

    private static double dailyMax(JSONObject json, String field) {
        JSONObject daily = json.optJSONObject("daily");
        if (daily == null) return Double.NaN;
        JSONArray values = daily.optJSONArray(field);
        if (values == null || values.length() == 0) return Double.NaN;
        double max = Double.NaN;
        for (int i = 0; i < values.length(); i++) {
            Object value = values.opt(i);
            if (value == null || JSONObject.NULL.equals(value)) continue;
            double parsed;
            try {
                parsed = value instanceof Number
                        ? ((Number) value).doubleValue()
                        : Double.parseDouble(String.valueOf(value));
            } catch (NumberFormatException ignored) {
                continue;
            }
            if (!Double.isFinite(parsed)) continue;
            if (!Double.isFinite(max) || parsed > max) max = parsed;
        }
        return max;
    }

    /** Returns {max, min} for today, falling back to "--" when Open-Meteo omits them. */
    private static String[] readTodayHighLow(JSONObject json, String currentTime) {
        String today = currentTime.length() >= 10 ? currentTime.substring(0, 10) : "";
        JSONObject daily = json.optJSONObject("daily");
        int index = 0;
        if (daily != null && !today.isEmpty()) {
            JSONArray times = daily.optJSONArray("time");
            if (times != null) {
                for (int i = 0; i < times.length(); i++) {
                    if (today.equals(times.optString(i))) {
                        index = i;
                        break;
                    }
                }
            }
        }
        String max = valueAt(daily == null ? null : daily.optJSONArray("temperature_2m_max"), index);
        String min = valueAt(daily == null ? null : daily.optJSONArray("temperature_2m_min"), index);
        return new String[]{max, min};
    }

    private static String valueAt(JSONArray values, int index) {
        if (values == null || index < 0 || index >= values.length()) return "--";
        Object value = values.opt(index);
        if (value == null || JSONObject.NULL.equals(value)) return "--";
        if (value instanceof Number) return String.valueOf(Math.round(((Number) value).doubleValue()));
        String text = String.valueOf(value).trim();
        if (text.isEmpty() || "null".equalsIgnoreCase(text)) return "--";
        try {
            return String.valueOf(Math.round(Double.parseDouble(text)));
        } catch (NumberFormatException ignored) {
            return text;
        }
    }

    private static String slotLabel(int hour, int minute, boolean arabic) {
        String suffixArabic = hour < 12 ? "صباحاً" : (hour < 17 ? "ظهراً" : "مساءً");
        if (arabic) {
            int display = hour % 12;
            if (display == 0) display = 12;
            String result = display + " " + suffixArabic;
            if (minute > 0) result = display + ":" + String.format(java.util.Locale.US, "%02d", minute) + " " + suffixArabic;
            return result;
        }
        String suffix = hour < 12 ? "AM" : "PM";
        int display = hour % 12;
        if (display == 0) display = 12;
        return minute > 0
                ? String.format(java.util.Locale.US, "%d:%02d %s", display, minute, suffix)
                : display + " " + suffix;
    }

    static int iconFor(int code, boolean isDay) {
        if (code >= 95) return R.drawable.ic_stat_thunder;
        if ((code >= 71 && code <= 77) || code == 85 || code == 86) return R.drawable.ic_stat_snow;
        if ((code >= 51 && code <= 57) || (code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
            return R.drawable.ic_stat_rain;
        }
        if (code == 45 || code == 48) return R.drawable.ic_stat_fog;
        if (code == 0 || code == 1) {
            return isDay ? R.drawable.ic_stat_clear_day : R.drawable.ic_stat_clear_night;
        }
        if (code == 2) {
            return isDay ? R.drawable.ic_stat_partly_cloudy_day : R.drawable.ic_stat_partly_cloudy_night;
        }
        return R.drawable.ic_stat_cloudy;
    }

    private static String fetch(String urlString) throws IOException {
        HttpURLConnection connection = (HttpURLConnection) new URL(urlString).openConnection();
        connection.setConnectTimeout(10000);
        connection.setReadTimeout(10000);
        connection.setRequestProperty("User-Agent", "WeatherApp-Android");
        try {
            int status = connection.getResponseCode();
            if (status != HttpURLConnection.HTTP_OK) throw new IOException("HTTP " + status);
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

    private static void postNotification(Context context, String title, String summary,
                                         String bigText, int smallIcon, int notificationId) {
        NotificationManager manager =
                (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) return;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N && !manager.areNotificationsEnabled()) return;

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(
                    CHANNEL_ID, "Weather updates", NotificationManager.IMPORTANCE_DEFAULT);
            channel.setDescription("Daily weather updates at the times you choose");
            manager.createNotificationChannel(channel);
        }

        Intent open = new Intent(context, MainActivity.class);
        open.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pending = PendingIntent.getActivity(
                context, 0, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        Notification.Builder builder = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                ? new Notification.Builder(context, CHANNEL_ID)
                : new Notification.Builder(context);
        Notification notification = builder
                .setSmallIcon(smallIcon)
                .setContentTitle(title)
                .setContentText(summary)
                .setStyle(new Notification.BigTextStyle().bigText(bigText))
                .setContentIntent(pending)
                .setAutoCancel(true)
                .build();

        try {
            manager.notify(notificationId, notification);
        } catch (Throwable t) {
            Log.w(TAG, "Could not post notification", t);
        }
    }

    static String conditionText(int code, boolean arabic) {
        if (arabic) {
            if (code == 0) return "صافٍ";
            if (code == 1) return "صافٍ غالباً";
            if (code == 2) return "غائم جزئياً";
            if (code == 3) return "غائم";
            if (code == 45 || code == 48) return "ضباب";
            if (code >= 51 && code <= 57) return "رذاذ";
            if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return "مطر";
            if ((code >= 71 && code <= 77) || code == 85 || code == 86) return "ثلج";
            if (code >= 95) return "عاصفة رعدية";
            return "غير معروف";
        }
        if (code == 0) return "Clear sky";
        if (code == 1) return "Mainly clear";
        if (code == 2) return "Partly cloudy";
        if (code == 3) return "Overcast";
        if (code == 45 || code == 48) return "Fog";
        if (code >= 51 && code <= 57) return "Drizzle";
        if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return "Rain";
        if ((code >= 71 && code <= 77) || code == 85 || code == 86) return "Snow";
        if (code >= 95) return "Thunderstorm";
        return "Unknown";
    }
}
