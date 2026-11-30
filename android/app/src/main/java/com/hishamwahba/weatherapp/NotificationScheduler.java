package com.hishamwahba.weatherapp;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.util.Log;

import java.util.Calendar;

/**
 * Schedules four weather notifications per day: 7 AM, noon, 6 PM and 10 PM.
 * Uses the framework AlarmManager — no background library needed. Each slot
 * is re-armed for the next day after it fires and after a reboot.
 */
final class NotificationScheduler {
    private static final String TAG = "WeatherApp";
    static final String ACTION_WEATHER = "com.hishamwahba.weatherapp.DAILY_WEATHER";
    static final String EXTRA_SLOT = "weather_slot";
    static final int[] SLOT_HOURS = {7, 12, 18, 22};
    private static final int[] REQUEST_CODES = {2101, 2102, 2103, 2104};

    private NotificationScheduler() {
    }

    static void scheduleNext(Context context) {
        try {
            if (!Prefs.notificationsEnabled(context)) {
                cancel(context);
                return;
            }
            AlarmManager alarms = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
            if (alarms == null) return;
            for (int i = 0; i < SLOT_HOURS.length; i++) {
                long when = nextOccurrence(SLOT_HOURS[i]);
                PendingIntent pending = pendingIntent(context, i);
                // setAndAllowWhileIdle is inexact but needs no special Play
                // permission and still works while the device is in Doze.
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, when, pending);
                } else {
                    alarms.set(AlarmManager.RTC_WAKEUP, when, pending);
                }
            }
            Log.i(TAG, "Four daily weather notifications scheduled");
        } catch (Throwable t) {
            Log.w(TAG, "Could not schedule weather notifications", t);
        }
    }

    static void cancel(Context context) {
        try {
            AlarmManager alarms = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
            if (alarms == null) return;
            for (int i = 0; i < SLOT_HOURS.length; i++) {
                alarms.cancel(pendingIntent(context, i));
            }
        } catch (Throwable t) {
            Log.w(TAG, "Could not cancel weather notifications", t);
        }
    }

    static int hourForSlot(int slot) {
        if (slot >= 0 && slot < SLOT_HOURS.length) return SLOT_HOURS[slot];
        return SLOT_HOURS[0];
    }

    private static PendingIntent pendingIntent(Context context, int slot) {
        Intent intent = new Intent(context, WeatherAlarmReceiver.class);
        intent.setAction(ACTION_WEATHER);
        intent.putExtra(EXTRA_SLOT, slot);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getBroadcast(context, REQUEST_CODES[slot], intent, flags);
    }

    /** Absolute time of the next occurrence of an hour, always in the future. */
    private static long nextOccurrence(int hour) {
        long now = System.currentTimeMillis();
        Calendar next = Calendar.getInstance();
        next.set(Calendar.HOUR_OF_DAY, hour);
        next.set(Calendar.MINUTE, 0);
        next.set(Calendar.SECOND, 0);
        next.set(Calendar.MILLISECOND, 0);
        if (next.getTimeInMillis() <= now) next.add(Calendar.DAY_OF_YEAR, 1);
        return next.getTimeInMillis();
    }
}
