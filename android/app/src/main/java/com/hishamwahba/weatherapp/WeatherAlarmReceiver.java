package com.hishamwahba.weatherapp;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.util.Log;

import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Wakes up at one of the four daily slots, posts weather, then arms the next day. */
public class WeatherAlarmReceiver extends BroadcastReceiver {
    private static final String TAG = "WeatherApp";

    @Override
    public void onReceive(Context context, Intent intent) {
        final PendingResult result = goAsync();
        final int slot = intent == null ? 0 : intent.getIntExtra(NotificationScheduler.EXTRA_SLOT, 0);
        final Context app = context.getApplicationContext();
        ExecutorService executor = Executors.newSingleThreadExecutor();
        executor.execute(() -> {
            try {
                WeatherWorker.refreshAndNotify(
                        app,
                        NotificationScheduler.hourForSlot(app, slot),
                        NotificationScheduler.minuteForSlot(app, slot));
            } catch (Throwable t) {
                Log.w(TAG, "Weather notification failed", t);
            } finally {
                try {
                    NotificationScheduler.scheduleNext(app);
                } catch (Throwable ignored) {
                }
                executor.shutdown();
                result.finish();
            }
        });
    }
}
