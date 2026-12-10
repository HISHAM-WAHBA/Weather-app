package com.hishamwahba.weatherapp;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.util.Log;

import org.json.JSONArray;

import java.util.ArrayList;
import java.util.Calendar;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

/**
 * Schedules the user's daily weather notifications (four by default: 7 AM,
 * noon, 6 PM and 10 PM). Uses the framework AlarmManager — no background
 * library needed. Each slot is re-armed for the next day after it fires and
 * after a reboot.
 */
final class NotificationScheduler {
    private static final String TAG = "WeatherApp";
    static final String ACTION_WEATHER = "com.hishamwahba.weatherapp.DAILY_WEATHER";
    static final String EXTRA_SLOT = "weather_slot";
    static final String EXTRA_HOUR = "weather_hour";
    static final String EXTRA_MINUTE = "weather_minute";
    static final int MAX_SLOTS = 8;
    private static final int REQUEST_BASE = 2100;
    private static final int[][] DEFAULT_TIMES = {{7, 0}, {12, 0}, {18, 0}, {22, 0}};

    private NotificationScheduler() {
    }

    /** Parses the user's saved "HH:mm" list, falling back to the four defaults. */
    static int[][] times(Context context) {
        List<int[]> parsed = new ArrayList<>();
        String raw = Prefs.notificationTimes(context);
        if (raw != null && !raw.trim().isEmpty()) {
            try {
                JSONArray array = new JSONArray(raw.trim());
                for (int i = 0; i < array.length() && parsed.size() < MAX_SLOTS; i++) {
                    addTime(parsed, array.optString(i, ""));
                }
            } catch (Throwable ignored) {
                for (String part : raw.split(",")) {
                    if (parsed.size() >= MAX_SLOTS) break;
                    addTime(parsed, part);
                }
            }
        }
        if (parsed.isEmpty()) return DEFAULT_TIMES;
        Collections.sort(parsed, new Comparator<int[]>() {
            @Override
            public int compare(int[] a, int[] b) {
                return Integer.compare(a[0] * 60 + a[1], b[0] * 60 + b[1]);
            }
        });
        return parsed.toArray(new int[0][]);
    }

    private static void addTime(List<int[]> target, String value) {
        if (value == null) return;
        String[] parts = value.trim().split(":");
        if (parts.length < 2) return;
        try {
            int hour = Integer.parseInt(parts[0].trim());
            int minute = Integer.parseInt(parts[1].trim());
            if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return;
            for (int[] existing : target) {
                if (existing[0] == hour && existing[1] == minute) return;
            }
            target.add(new int[]{hour, minute});
        } catch (NumberFormatException ignored) {
        }
    }

    static void scheduleNext(Context context) {
        try {
            if (!Prefs.notificationsEnabled(context)) {
                cancel(context);
                return;
            }
            AlarmManager alarms = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
            if (alarms == null) return;
            int[][] slots = times(context);
            for (int i = 0; i < slots.length; i++) {
                int hour = slots[i][0];
                int minute = slots[i][1];
                long when = nextOccurrence(hour, minute);
                PendingIntent pending = pendingIntent(context, i, hour, minute);
                // setAndAllowWhileIdle is inexact but needs no special Play
                // permission and still works while the device is in Doze.
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, when, pending);
                } else {
                    alarms.set(AlarmManager.RTC_WAKEUP, when, pending);
                }
            }
            // Cancel alarms for slots that no longer exist.
            for (int i = slots.length; i < MAX_SLOTS; i++) {
                alarms.cancel(pendingIntent(context, i, 0, 0));
            }
            Log.i(TAG, "Weather notifications scheduled: " + slots.length);
        } catch (Throwable t) {
            Log.w(TAG, "Could not schedule weather notifications", t);
        }
    }

    static void cancel(Context context) {
        try {
            AlarmManager alarms = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
            if (alarms == null) return;
            for (int i = 0; i < MAX_SLOTS; i++) {
                alarms.cancel(pendingIntent(context, i, 0, 0));
            }
        } catch (Throwable t) {
            Log.w(TAG, "Could not cancel weather notifications", t);
        }
    }

    static int hourForSlot(Context context, int slot) {
        int[][] slots = times(context);
        if (slot >= 0 && slot < slots.length) return slots[slot][0];
        return DEFAULT_TIMES[0][0];
    }

    static int minuteForSlot(Context context, int slot) {
        int[][] slots = times(context);
        if (slot >= 0 && slot < slots.length) return slots[slot][1];
        return DEFAULT_TIMES[0][1];
    }

    private static PendingIntent pendingIntent(Context context, int slot, int hour, int minute) {
        Intent intent = new Intent(context, WeatherAlarmReceiver.class);
        intent.setAction(ACTION_WEATHER);
        intent.putExtra(EXTRA_SLOT, slot);
        intent.putExtra(EXTRA_HOUR, hour);
        intent.putExtra(EXTRA_MINUTE, minute);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getBroadcast(context, REQUEST_BASE + slot, intent, flags);
    }

    /** Absolute time of the next occurrence of an hour:minute, always in the future. */
    private static long nextOccurrence(int hour, int minute) {
        long now = System.currentTimeMillis();
        Calendar next = Calendar.getInstance();
        next.set(Calendar.HOUR_OF_DAY, hour);
        next.set(Calendar.MINUTE, minute);
        next.set(Calendar.SECOND, 0);
        next.set(Calendar.MILLISECOND, 0);
        if (next.getTimeInMillis() <= now) next.add(Calendar.DAY_OF_YEAR, 1);
        return next.getTimeInMillis();
    }
}
