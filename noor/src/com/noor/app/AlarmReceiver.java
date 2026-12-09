package com.noor.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import org.json.JSONArray;
import org.json.JSONObject;

public class AlarmReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent in) {
        String type = in.getStringExtra("type");
        try {
            if ("mark".equals(type)) {
                Scheduler.markPrayed(c, in.getStringExtra("d"), in.getStringExtra("k"), true);
                return;
            }
            if ("track".equals(type)) {
                Scheduler.showTrack(c, in.getStringExtra("k"), in.getStringExtra("n"), in.getStringExtra("d"));
                Scheduler.scheduleTrackers(c);
                return;
            }
            JSONObject cfg = Scheduler.cfg(c);
            if (cfg == null) return;
            if ("dhikr".equals(type)) {
                JSONObject d = cfg.optJSONObject("dhikr");
                JSONArray pool = d == null ? null : d.optJSONArray("pool");
                if (pool != null && pool.length() > 0) {
                    SharedPreferences p = c.getSharedPreferences("noor", Context.MODE_PRIVATE);
                    int idx = p.getInt("dhikrIdx", 0) % pool.length();
                    p.edit().putInt("dhikrIdx", idx + 1).apply();
                    Scheduler.showDhikr(c, pool.getString(idx));
                }
                Scheduler.scheduleDhikr(c);
            } else if ("adhan".equals(type)) {
                JSONArray t = cfg.optJSONArray("adhanTimes");
                int i = in.getIntExtra("i", 0);
                if (t != null && i < t.length()) {
                    JSONObject o = t.getJSONObject(i);
                    if (System.currentTimeMillis() - o.getLong("t") < 10 * 60 * 1000L) {
                        Scheduler.playAdhan(c, "حان الآن وقت " + o.optString("name"), o.optInt("voice", 1));
                    }
                }
                Scheduler.scheduleAdhan(c);
            }
        } catch (Exception e) { }
    }
}
