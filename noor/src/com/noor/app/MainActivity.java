package com.noor.app;

import android.Manifest;
import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebResourceRequest;
import android.widget.Toast;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;

public class MainActivity extends Activity implements SensorEventListener {
    WebView web;
    MediaPlayer preview;
    final Handler ui = new Handler(Looper.getMainLooper());

    // compass
    SensorManager sm;
    Sensor rotVec, accel, mag;
    float[] rMat = new float[9];
    float[] rOut = new float[3];
    float[] gAcc = null, gMag = null;
    double heading = -1;
    boolean compassOn = false;

    // location
    LocationManager lm;
    LocationListener locListener;
    boolean waitingLoc = false;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        Scheduler.ensureChannels(this);
        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#0f2a22"));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        web.addJavascriptInterface(new Bridge(), "NoorNative");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
        });
        setContentView(web);
        web.loadUrl("file:///android_asset/www/index.html");
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != 0) {
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 1);
        }
        Scheduler.rescheduleAll(this);
    }

    @Override public void onConfigurationChanged(android.content.res.Configuration c) {
        super.onConfigurationChanged(c);
        web.evaluateJavascript("window.noorSys&&noorSys()", null);
    }

    @Override public void onBackPressed() {
        web.evaluateJavascript("(window.noorBack?window.noorBack():false)", v -> {
            if (!"true".equals(v)) finish();
        });
    }

    @Override protected void onPause() {
        try { getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); } catch (Throwable t) { }
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        try {
            web.evaluateJavascript("(window.noorKeepState?noorKeepState():false)", v -> {
                if ("true".equals(v)) {
                    try { getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); } catch (Throwable t) { }
                }
            });
        } catch (Throwable t) { }
    }

    @Override protected void onDestroy() {
        stopPreview();
        stopCompass();
        super.onDestroy();
    }

    void stopPreview() {
        try { if (preview != null) { preview.stop(); preview.release(); } } catch (Exception e) { }
        preview = null;
    }

    // ---------------- compass ----------------
    void startCompass() {
        try {
            if (compassOn) return;
            sm = (SensorManager) getSystemService(Context.SENSOR_SERVICE);
            if (sm == null) return;
            rotVec = sm.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR);
            if (rotVec != null) {
                sm.registerListener(this, rotVec, SensorManager.SENSOR_DELAY_UI);
            } else {
                accel = sm.getDefaultSensor(Sensor.TYPE_ACCELEROMETER);
                mag = sm.getDefaultSensor(Sensor.TYPE_MAGNETIC_FIELD);
                if (accel == null || mag == null) return;
                sm.registerListener(this, accel, SensorManager.SENSOR_DELAY_UI);
                sm.registerListener(this, mag, SensorManager.SENSOR_DELAY_UI);
            }
            compassOn = true;
        } catch (Throwable t) { }
    }

    void stopCompass() {
        try { if (sm != null) sm.unregisterListener(this); } catch (Throwable t) { }
        compassOn = false;
        heading = -1;
    }

    @Override public void onSensorChanged(SensorEvent e) {
        try {
            float[] vals;
            if (e.sensor.getType() == Sensor.TYPE_ROTATION_VECTOR) {
                SensorManager.getRotationMatrixFromVector(rMat, e.values);
            } else if (e.sensor.getType() == Sensor.TYPE_ACCELEROMETER) {
                gAcc = e.values.clone();
                if (gMag == null) return;
                if (!SensorManager.getRotationMatrix(rMat, null, gAcc, gMag)) return;
            } else if (e.sensor.getType() == Sensor.TYPE_MAGNETIC_FIELD) {
                gMag = e.values.clone();
                if (gAcc == null) return;
                if (!SensorManager.getRotationMatrix(rMat, null, gAcc, gMag)) return;
            } else return;
            SensorManager.getOrientation(rMat, rOut);
            double deg = (Math.toDegrees(rOut[0]) + 360) % 360;
            if (heading < 0) heading = deg;
            else {
                double d = ((deg - heading + 540) % 360) - 180;
                heading = (heading + d * 0.25 + 360) % 360;
            }
            final double out = heading;
            ui.post(() -> {
                try { web.evaluateJavascript("window.onHeading&&onHeading(" + out + ")", null); } catch (Throwable t) { }
            });
        } catch (Throwable t) { }
    }

    @Override public void onAccuracyChanged(Sensor s, int a) { }

    // ---------------- location ----------------
    boolean hasLocation() {
        return Build.VERSION.SDK_INT < 23 || checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
            || checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
    }

    void askLocation() {
        if (Build.VERSION.SDK_INT >= 23 && !hasLocation()) {
            waitingLoc = true;
            requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION}, 2);
            return;
        }
        requestLocation();
    }

    boolean locOn() {
        try {
            LocationManager m = (LocationManager) getSystemService(Context.LOCATION_SERVICE);
            return m != null && (m.isProviderEnabled(LocationManager.GPS_PROVIDER) || m.isProviderEnabled(LocationManager.NETWORK_PROVIDER));
        } catch (Throwable t) { return false; }
    }

    void requestLocation() {
        try {
            lm = (LocationManager) getSystemService(Context.LOCATION_SERVICE);
            if (lm == null) { jsLocError("خدمة الموقع غير متاحة"); return; }
            if (!locOn()) { jsLocError("خدمة الموقع مقفولة في الهاتف"); return; }
            Location last = null;
            try { last = lm.getLastKnownLocation(LocationManager.NETWORK_PROVIDER); } catch (Throwable t) { }
            if (last == null) { try { last = lm.getLastKnownLocation(LocationManager.GPS_PROVIDER); } catch (Throwable t) { } }
            if (last != null && System.currentTimeMillis() - last.getTime() < 5 * 60 * 1000L) { deliver(last); return; }
            if (locListener != null) return;
            locListener = new LocationListener() {
                @Override public void onLocationChanged(Location l) { deliver(l); }
                @Override public void onStatusChanged(String p, int s, Bundle e) { }
                @Override public void onProviderEnabled(String p) { }
                @Override public void onProviderDisabled(String p) { }
            };
            boolean any = false;
            try { lm.requestLocationUpdates(LocationManager.GPS_PROVIDER, 0, 0, locListener, Looper.getMainLooper()); any = true; } catch (Throwable t) { }
            try { lm.requestLocationUpdates(LocationManager.NETWORK_PROVIDER, 0, 0, locListener, Looper.getMainLooper()); any = true; } catch (Throwable t) { }
            if (!any) { jsLocError("خدمة الموقع مغلقة في الهاتف"); return; }
            ui.postDelayed(() -> {
                if (locListener != null) {
                    jsLocError("لم يتم تحديد الموقع. تأكد أن GPS مفتوح وجرب في مكان مكشوف");
                    stopLoc();
                }
            }, 20000);
        } catch (Throwable t) {
            jsLocError("تعذّر تحديد الموقع");
        }
    }

    void stopLoc() {
        try { if (lm != null && locListener != null) lm.removeUpdates(locListener); } catch (Throwable t) { }
        locListener = null;
    }

    void deliver(Location l) {
        stopLoc();
        final double la = l.getLatitude(), lo = l.getLongitude();
        final float ac = l.getAccuracy();
        ui.post(() -> {
            try {
                web.evaluateJavascript("window.onLocation&&onLocation(" + la + "," + lo + "," + ac + ")", null);
            } catch (Throwable t) { }
        });
    }

    void jsLocError(final String msg) {
        ui.post(() -> {
            try { web.evaluateJavascript("window.onLocationError&&onLocationError(" + org.json.JSONObject.quote(msg) + ")", null); } catch (Throwable t) { }
        });
    }

    // ---------------- nearest mosque (OpenStreetMap) ----------------
    static final String[] OSM_HOSTS = {
        "https://overpass-api.de/api/interpreter",
        "https://overpass.kumi.systems/api/interpreter",
        "https://overpass.private.coffee/api/interpreter",
        "https://overpass.osm.ch/api/interpreter"
    };

    static double distM(double la1, double lo1, double la2, double lo2) {
        double R = 6371000d, dLa = Math.toRadians(la2 - la1), dLo = Math.toRadians(lo2 - lo1);
        double a = Math.sin(dLa / 2) * Math.sin(dLa / 2)
                 + Math.cos(Math.toRadians(la1)) * Math.cos(Math.toRadians(la2)) * Math.sin(dLo / 2) * Math.sin(dLo / 2);
        return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
    }

    static boolean isArabic(String s) {
        if (s == null) return false;
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c >= 0x0600 && c <= 0x06FF) return true;
        }
        return false;
    }

    static String pickName(org.json.JSONObject t) {
        String[] keys = {"name:ar", "name:arz", "alt_name", "official_name", "name", "name:en", "int_name", "old_name"};
        String latin = null;
        for (String k : keys) {
            String v = t.optString(k, "");
            if (v == null) continue;
            v = v.split(";")[0].trim();
            if (v.isEmpty()) continue;
            if (isArabic(v)) return v;
            if (latin == null) latin = v;
        }
        return latin;
    }

    String httpGet(String url, int ct, int rt) { return http("GET", url, null, ct, rt); }

    String httpPost(String url, String form, int ct, int rt) { return http("POST", url, form, ct, rt); }

    String http(String method, String url, String form, int ct, int rt) {
        HttpURLConnection cn = null;
        try {
            cn = (HttpURLConnection) new URL(url).openConnection();
            cn.setConnectTimeout(ct);
            cn.setReadTimeout(rt);
            cn.setInstanceFollowRedirects(true);
            cn.setRequestProperty("User-Agent", "NoorApp/1.9 (Android; nearest-mosque; contact: noor.app)");
            cn.setRequestProperty("Accept", "application/json");
            cn.setRequestProperty("Accept-Encoding", "identity");
            if ("POST".equals(method)) {
                cn.setRequestMethod("POST");
                cn.setDoOutput(true);
                cn.setRequestProperty("Content-Type", "application/x-www-form-urlencoded; charset=UTF-8");
                byte[] b = form.getBytes("UTF-8");
                cn.setFixedLengthStreamingMode(b.length);
                java.io.OutputStream os = cn.getOutputStream();
                os.write(b);
                os.flush();
                os.close();
            }
            int code = cn.getResponseCode();
            if (code != 200) return null;
            InputStream is = cn.getInputStream();
            ByteArrayOutputStream bo = new ByteArrayOutputStream();
            byte[] buf = new byte[8192];
            int n;
            while ((n = is.read(buf)) > 0) bo.write(buf, 0, n);
            is.close();
            return bo.toString("UTF-8");
        } catch (Throwable t) {
            return null;
        } finally {
            if (cn != null) try { cn.disconnect(); } catch (Throwable t) { }
        }
    }

    static String osmQuery(int r, double lat, double lon) {
        return "[out:json][timeout:20];("
            + "nwr[\"amenity\"=\"place_of_worship\"][\"religion\"=\"muslim\"](around:" + r + "," + lat + "," + lon + ");"
            + "nwr[\"building\"=\"mosque\"](around:" + r + "," + lat + "," + lon + ");"
            + ");out center 60;";
    }

    // builds a sorted, de-duplicated JSON list: [{n,la,lo,d,ar}]
    static org.json.JSONArray finish(java.util.List<double[]> pts, java.util.List<String> names, java.util.List<Double> ds) {
        java.util.List<Integer> idx = new java.util.ArrayList<>();
        for (int i = 0; i < ds.size(); i++) idx.add(i);
        final java.util.List<Double> fd = ds;
        java.util.Collections.sort(idx, new java.util.Comparator<Integer>() {
            public int compare(Integer a, Integer b) { return Double.compare(fd.get(a), fd.get(b)); }
        });
        org.json.JSONArray out = new org.json.JSONArray();
        int lim = Math.min(idx.size(), 20);
        for (int k = 0; k < lim; k++) {
            int i = idx.get(k);
            org.json.JSONObject it = new org.json.JSONObject();
            try {
                it.put("n", names.get(i));
                it.put("la", pts.get(i)[0]);
                it.put("lo", pts.get(i)[1]);
                it.put("d", Math.round(ds.get(i)));
                it.put("ar", isArabic(names.get(i)));
            } catch (Throwable t) { }
            out.put(it);
        }
        return out;
    }

    static boolean addPoint(java.util.List<double[]> pts, java.util.List<String> names, java.util.List<Double> ds,
                            double la, double lo, String nm, double d) {
        for (int j = 0; j < ds.size(); j++) {
            if (distM(pts.get(j)[0], pts.get(j)[1], la, lo) < 55) {
                if (isArabic(nm) && !isArabic(names.get(j))) {
                    names.set(j, nm);
                    pts.get(j)[0] = la;
                    pts.get(j)[1] = lo;
                    ds.set(j, d);
                }
                return false;
            }
        }
        pts.add(new double[]{la, lo});
        names.add(nm);
        ds.add(d);
        return true;
    }

    org.json.JSONArray parseOsm(String body, double lat, double lon) {
        if (body == null) return null;
        String b = body.trim();
        if (!b.startsWith("{")) return null;
        try {
            org.json.JSONObject o = new org.json.JSONObject(b);
            org.json.JSONArray els = o.optJSONArray("elements");
            if (els == null) return null;
            java.util.List<double[]> pts = new java.util.ArrayList<>();
            java.util.List<String> names = new java.util.ArrayList<>();
            java.util.List<Double> ds = new java.util.ArrayList<>();
            for (int i = 0; i < els.length(); i++) {
                org.json.JSONObject e = els.optJSONObject(i);
                if (e == null) continue;
                double la = e.optDouble("lat", Double.NaN), lo = e.optDouble("lon", Double.NaN);
                if (Double.isNaN(la) || Double.isNaN(lo)) {
                    org.json.JSONObject c = e.optJSONObject("center");
                    if (c != null) {
                        la = c.optDouble("lat", Double.NaN);
                        lo = c.optDouble("lon", Double.NaN);
                    }
                }
                if (Double.isNaN(la) || Double.isNaN(lo)) continue;
                org.json.JSONObject t = e.optJSONObject("tags");
                String nm = t == null ? null : pickName(t);
                if (nm == null || nm.trim().isEmpty()) nm = "مسجد";
                addPoint(pts, names, ds, la, lo, nm, distM(lat, lon, la, lo));
            }
            if (pts.isEmpty()) return null;
            return finish(pts, names, ds);
        } catch (Throwable t) {
            return null;
        }
    }

    org.json.JSONArray parsePhoton(String body, double lat, double lon, java.util.List<double[]> pts,
                                   java.util.List<String> names, java.util.List<Double> ds) {
        if (body == null) return null;
        try {
            org.json.JSONObject o = new org.json.JSONObject(body.trim());
            org.json.JSONArray fs = o.optJSONArray("features");
            if (fs == null) return null;
            for (int i = 0; i < fs.length(); i++) {
                org.json.JSONObject f = fs.optJSONObject(i);
                if (f == null) continue;
                org.json.JSONObject pr = f.optJSONObject("properties");
                org.json.JSONObject g = f.optJSONObject("geometry");
                if (pr == null || g == null) continue;
                org.json.JSONArray c = g.optJSONArray("coordinates");
                if (c == null || c.length() < 2) continue;
                double lo = c.optDouble(0, Double.NaN), la = c.optDouble(1, Double.NaN);
                if (Double.isNaN(la) || Double.isNaN(lo)) continue;
                String val = pr.optString("osm_value", "");
                if (!"place_of_worship".equals(val) && !"mosque".equals(val)) continue;
                double d = distM(lat, lon, la, lo);
                if (d > 20000) continue;
                String nm = pr.optString("name", "");
                if (nm == null || nm.trim().isEmpty()) nm = "مسجد";
                addPoint(pts, names, ds, la, lo, nm.trim(), d);
            }
            return pts.isEmpty() ? null : finish(pts, names, ds);
        } catch (Throwable t) {
            return null;
        }
    }

    void findMosques(final double lat, final double lon, final int startRadius) {
        new Thread(new Runnable() {
            public void run() {
                final long deadline = System.currentTimeMillis() + 32000L;
                int[] steps = startRadius > 0
                        ? new int[]{startRadius, startRadius * 2, startRadius * 4}
                        : new int[]{1200, 2500, 5000, 10000};
                org.json.JSONArray found = null;
                int usedR = 0;
                String src = "";
                for (int si = 0; si < steps.length && found == null; si++) {
                    int r = steps[si];
                    for (int hi = 0; hi < OSM_HOSTS.length; hi++) {
                        if (System.currentTimeMillis() > deadline) break;
                        String body = httpPost(OSM_HOSTS[hi], "data=" + enc(osmQuery(r, lat, lon)), 9000, 15000);
                        org.json.JSONArray arr = parseOsm(body, lat, lon);
                        if (arr != null && arr.length() > 0) {
                            found = arr;
                            usedR = r;
                            src = "osm";
                            break;
                        }
                    }
                }
                if (found == null && System.currentTimeMillis() < deadline) {
                    java.util.List<double[]> pts = new java.util.ArrayList<>();
                    java.util.List<String> names = new java.util.ArrayList<>();
                    java.util.List<Double> ds = new java.util.ArrayList<>();
                    String[] qs = {"مسجد", "mosque", "masjid"};
                    for (String q : qs) {
                        if (System.currentTimeMillis() > deadline) break;
                        String body = httpGet("https://photon.komoot.io/api/?q=" + enc(q) + "&lat=" + lat + "&lon=" + lon + "&limit=30", 8000, 12000);
                        parsePhoton(body, lat, lon, pts, names, ds);
                    }
                    if (!pts.isEmpty()) {
                        found = finish(pts, names, ds);
                        usedR = 5000;
                        src = "photon";
                    }
                }
                final org.json.JSONArray out = found;
                final int ur = usedR;
                final String s = src;
                ui.post(new Runnable() {
                    public void run() {
                        try {
                            if (out == null) {
                                web.evaluateJavascript("window.onMosquesError&&onMosquesError('')", null);
                            } else {
                                web.evaluateJavascript("window.onMosquesList&&onMosquesList(" + ur + ","
                                        + org.json.JSONObject.quote(out.toString()) + ","
                                        + org.json.JSONObject.quote(s) + ")", null);
                            }
                        } catch (Throwable t) { }
                    }
                });
            }
        }).start();
    }

    static String enc(String s) {
        try { return URLEncoder.encode(s, "UTF-8"); } catch (Throwable t) { return s; }
    }

    // ---------------- bridge ----------------
    class Bridge {
        @JavascriptInterface public void saveConfig(String json) {
            SharedPreferences p = getSharedPreferences("noor", Context.MODE_PRIVATE);
            p.edit().putString("cfg", json).apply();
            Scheduler.rescheduleAll(MainActivity.this);
        }
        @JavascriptInterface public void playAdhan(int n) {
            runOnUiThread(() -> {
                stopPreview();
                int id = getResources().getIdentifier("adhan_" + n, "raw", getPackageName());
                if (id == 0) return;
                preview = MediaPlayer.create(MainActivity.this, id);
                if (preview != null) {
                    preview.setOnCompletionListener(m -> web.evaluateJavascript("window.adhanEnded&&adhanEnded()", null));
                    preview.start();
                }
            });
        }
        @JavascriptInterface public boolean isDark() {
            return (getResources().getConfiguration().uiMode & android.content.res.Configuration.UI_MODE_NIGHT_MASK) == android.content.res.Configuration.UI_MODE_NIGHT_YES;
        }
        @JavascriptInterface public void stopAdhan() { runOnUiThread(() -> stopPreview()); }
        @JavascriptInterface public void keepOn(final boolean on) {
            runOnUiThread(() -> {
                try {
                    if (on) getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                    else getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                } catch (Throwable t) { }
            });
        }

        @JavascriptInterface public boolean canNotify() {
            return Build.VERSION.SDK_INT < 33 || checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == 0;
        }
        @JavascriptInterface public void askNotify() {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= 33) requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 1);
            });
        }
        @JavascriptInterface public void openNotifSettings() {
            runOnUiThread(() -> {
                try {
                    Intent i = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS);
                    i.putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName());
                    startActivity(i);
                } catch (Throwable t) { }
            });
        }
        @JavascriptInterface public void testDhikr(String text) { Scheduler.showDhikr(MainActivity.this, text); }
        @JavascriptInterface public void testAdhan(int voice) { Scheduler.playAdhan(MainActivity.this, "تجربة الأذان", voice); }
        @JavascriptInterface public void stopAdhanPlayback() {
            try { startService(new Intent(MainActivity.this, AdhanService.class).setAction(AdhanService.ACTION_STOP)); } catch (Throwable t) { }
        }
        @JavascriptInterface public void toast(String t) { runOnUiThread(() -> Toast.makeText(MainActivity.this, t, Toast.LENGTH_SHORT).show()); }

        // compass
        @JavascriptInterface public void startCompass() { runOnUiThread(() -> MainActivity.this.startCompass()); }
        @JavascriptInterface public void stopCompass() { runOnUiThread(() -> MainActivity.this.stopCompass()); }

        // location
        @JavascriptInterface public boolean hasLocationPermission() { return hasLocation(); }
        @JavascriptInterface public void requestLocation() { runOnUiThread(() -> askLocation()); }
        @JavascriptInterface public void findMosques(double lat, double lon, int radius) { MainActivity.this.findMosques(lat, lon, radius); }
        @JavascriptInterface public boolean locationOn() { return locOn(); }
        @JavascriptInterface public String getPrayed() { return Scheduler.prayed(MainActivity.this).toString(); }
        @JavascriptInterface public void markPrayed(String d, String k, boolean on) { Scheduler.markPrayed(MainActivity.this, d, k, on); }
        @JavascriptInterface public void openAppSettings() {
            runOnUiThread(() -> {
                try { startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()))); } catch (Throwable t) { }
            });
        }
        @JavascriptInterface public void openLocationSettings() {
            runOnUiThread(() -> {
                try { startActivity(new Intent(Settings.ACTION_LOCATION_SOURCE_SETTINGS)); } catch (Throwable t) { }
            });
        }

        // intents
        @JavascriptInterface public void openMap(double lat, double lon, String label) {
            runOnUiThread(() -> {
                try {
                    String q = Uri.encode(label == null ? "" : label);
                    Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse("geo:" + lat + "," + lon + "?q=" + lat + "," + lon + "(" + q + ")"));
                    startActivity(i);
                } catch (Throwable t) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://maps.google.com/?q=" + lat + "," + lon))); } catch (Throwable t2) { }
                }
            });
        }
        @JavascriptInterface public void openUrl(String url) {
            runOnUiThread(() -> {
                try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Throwable t) { }
            });
        }

        // diagnostics
        @JavascriptInterface public boolean canExact() { return Scheduler.canExact(MainActivity.this); }
        @JavascriptInterface public void openExactSettings() {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= 31) {
                    try {
                        Intent i = new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, Uri.parse("package:" + getPackageName()));
                        startActivity(i);
                    } catch (Throwable t) { }
                }
            });
        }
        @JavascriptInterface public boolean ignoringBattery() { return Scheduler.ignoringBattery(MainActivity.this); }
        @JavascriptInterface public void askIgnoreBattery() {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT < 23) return;
                try {
                    Intent i = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + getPackageName()));
                    startActivity(i);
                } catch (Throwable t) {
                    try { startActivity(new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)); } catch (Throwable t2) { }
                }
            });
        }
        @JavascriptInterface public void vibrate(int ms) {
            try {
                android.os.Vibrator v = (android.os.Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
                if (v != null && v.hasVibrator()) v.vibrate(ms);
            } catch (Throwable t) { }
        }
        // ---------------- mushaf pages ----------------
        static final int M_TOTAL = 604, M_BUNDLED = 20;
        final java.util.concurrent.ExecutorService mPool = java.util.concurrent.Executors.newSingleThreadExecutor();
        volatile boolean mStopAll = false;

        volatile boolean mMigrated = false;
        java.io.File mDir() {
            java.io.File d = new java.io.File(getFilesDir(), "mushaf");
            if (!d.exists()) d.mkdirs();
            if (!mMigrated) { mMigrated = true; mFixNames(d); }
            return d;
        }
        // Older builds formatted page names with a locale-aware %03d pattern, which on an
        // Arabic-locale phone writes Arabic-Indic digits. Rename those files back to ASCII
        // digits so pages already downloaded are kept, and drop half-finished .part files.
        void mFixNames(java.io.File d) {
            try {
                java.io.File[] fs = d.listFiles();
                if (fs == null) return;
                for (int i = 0; i < fs.length; i++) {
                    java.io.File f = fs[i];
                    String n = f.getName();
                    if (n.indexOf(".part") >= 0) { f.delete(); continue; }
                    StringBuilder sb = new StringBuilder(n.length());
                    boolean changed = false;
                    for (int k = 0; k < n.length(); k++) {
                        char c = n.charAt(k);
                        if (c >= '\u0660' && c <= '\u0669') { sb.append((char) ('0' + (c - '\u0660'))); changed = true; }
                        else if (c >= '\u06F0' && c <= '\u06F9') { sb.append((char) ('0' + (c - '\u06F0'))); changed = true; }
                        else sb.append(c);
                    }
                    if (!changed) continue;
                    java.io.File to = new java.io.File(d, sb.toString());
                    if (to.exists()) { f.delete(); } else { f.renameTo(to); }
                }
            } catch (Throwable t) { }
        }
        String pName(int p) { return "p" + (p < 10 ? "00" : (p < 100 ? "0" : "")) + p + ".png"; }
        java.io.File mFile(int p) { return new java.io.File(mDir(), pName(p)); }
        boolean mHave(int p) { java.io.File f = mFile(p); return f.exists() && f.length() > 20000; }

        @JavascriptInterface public String mushafPath(int p) {
            if (p < 1 || p > M_TOTAL) return "";
            if (mHave(p)) return "file://" + mFile(p).getAbsolutePath();
            if (p <= M_BUNDLED) return "file:///android_asset/mushaf/" + pName(p);
            return "";
        }
        @JavascriptInterface public int mushafCached() {
            int n = 0;
            for (int p = M_BUNDLED + 1; p <= M_TOTAL; p++) if (mHave(p)) n++;
            return n;
        }
        @JavascriptInterface public boolean mushafWifi() {
            try {
                android.net.ConnectivityManager cm = (android.net.ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
                android.net.NetworkInfo ni = cm.getActiveNetworkInfo();
                if (ni == null || !ni.isConnected()) return false;
                int t = ni.getType();
                return t == android.net.ConnectivityManager.TYPE_WIFI || t == android.net.ConnectivityManager.TYPE_ETHERNET;
            } catch (Throwable t) { return true; }
        }
        @JavascriptInterface public void mushafClear() {
            for (int p = M_BUNDLED + 1; p <= M_TOTAL; p++) { java.io.File f = mFile(p); if (f.exists()) f.delete(); }
        }
        @JavascriptInterface public void mushafDownload(final int p) {
            mPool.execute(() -> {
                String err = mFetchPage(p);
                if (err == null) jsM("window.mushafPageReady&&mushafPageReady(" + p + "," + org.json.JSONObject.quote(mushafPath(p)) + ")");
                else jsM("window.mushafPageFail&&mushafPageFail(" + p + "," + org.json.JSONObject.quote(err) + ")");
            });
        }
        @JavascriptInterface public void mushafDownloadAll() {
            mStopAll = false;
            mPool.execute(() -> {
                int done = 0, failed = 0, total = M_TOTAL - M_BUNDLED;
                for (int p = M_BUNDLED + 1; p <= M_TOTAL && !mStopAll; p++) {
                    if (mHave(p)) { done++; }
                    else if (mFetchPage(p) == null) done++;
                    else failed++;
                    if ((done + failed) % 2 == 0) jsM("window.mushafAllProgress&&mushafAllProgress(" + done + "," + total + "," + failed + ")");
                }
                jsM("window.mushafAllDone&&mushafAllDone(" + done + "," + failed + ")");
            });
        }
        @JavascriptInterface public void mushafStopAll() { mStopAll = true; }

        // ---------------- tafsir editions ----------------
        final java.util.concurrent.ExecutorService tPool = java.util.concurrent.Executors.newSingleThreadExecutor();
        volatile boolean tStop = false;

        java.io.File tDir(String ed) {
            java.io.File d = new java.io.File(getFilesDir(), "tf_" + ed.replaceAll("[^a-z0-9-]", "_"));
            if (!d.exists()) d.mkdirs();
            return d;
        }
        java.io.File tFile(String ed, int s) { return new java.io.File(tDir(ed), s + ".json"); }

        @JavascriptInterface public String tfRead(String ed, int s) {
            try {
                java.io.File f = tFile(ed, s);
                if (!f.exists()) return "";
                byte[] b = new byte[(int) f.length()];
                java.io.FileInputStream fi = new java.io.FileInputStream(f);
                int off = 0, n;
                while (off < b.length && (n = fi.read(b, off, b.length - off)) > 0) off += n;
                fi.close();
                return new String(b, 0, off, "UTF-8");
            } catch (Throwable t) { return ""; }
        }
        @JavascriptInterface public int tfCount(String ed) {
            int n = 0;
            for (int s = 1; s <= 114; s++) if (tFile(ed, s).length() > 10) n++;
            return n;
        }
        @JavascriptInterface public void tfClear(String ed) {
            for (int s = 1; s <= 114; s++) { java.io.File f = tFile(ed, s); if (f.exists()) f.delete(); }
        }
        @JavascriptInterface public void tfStop() { tStop = true; }
        @JavascriptInterface public void tfDownload(final String ed) {
            tStop = false;
            tPool.execute(() -> {
                int done = 0, failed = 0;
                for (int s = 1; s <= 114 && !tStop; s++) {
                    if (tFile(ed, s).length() > 10) done++;
                    else if (tFetchTf(ed, s) == null) done++;
                    else failed++;
                    jsM("window.tfProgress&&tfProgress(" + org.json.JSONObject.quote(ed) + "," + done + "," + failed + ")");
                }
                jsM("window.tfDone&&tfDone(" + org.json.JSONObject.quote(ed) + "," + done + "," + failed + ")");
            });
        }
        String tFetchTf(String ed, int s) {
            String[] urls = new String[]{
                "https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/" + ed + "/" + s + ".json",
                "https://raw.githubusercontent.com/spa5k/tafsir_api/main/tafsir/" + ed + "/" + s + ".json"
            };
            String last = "net";
            for (int u = 0; u < urls.length; u++) {
                for (int attempt = 0; attempt < 2; attempt++) {
                    HttpURLConnection cn = null;
                    try {
                        cn = (HttpURLConnection) new URL(urls[u]).openConnection();
                        cn.setConnectTimeout(12000);
                        cn.setReadTimeout(30000);
                        cn.setInstanceFollowRedirects(true);
                        cn.setRequestProperty("User-Agent", "NoorApp/1.12");
                        if (cn.getResponseCode() != 200) { last = "http"; continue; }
                        java.io.InputStream in = cn.getInputStream();
                        java.io.ByteArrayOutputStream bo = new java.io.ByteArrayOutputStream();
                        byte[] buf = new byte[16384];
                        int n, total = 0;
                        while ((n = in.read(buf)) > 0) { bo.write(buf, 0, n); total += n; if (total > 6000000) break; }
                        try { in.close(); } catch (Throwable t) { }
                        byte[] data = bo.toByteArray();
                        if (data.length < 20) { last = "bad"; continue; }
                        java.io.File tmp = new java.io.File(tDir(ed), s + ".part");
                        java.io.FileOutputStream fo = new java.io.FileOutputStream(tmp);
                        fo.write(data); fo.flush(); fo.close();
                        java.io.File dst = tFile(ed, s);
                        if (dst.exists()) dst.delete();
                        if (!tmp.renameTo(dst)) { last = "io"; continue; }
                        return null;
                    } catch (java.io.IOException e) { last = "net"; }
                    catch (Throwable t) { last = "io"; }
                    finally { if (cn != null) { try { cn.disconnect(); } catch (Throwable t) { } } }
                }
            }
            return last;
        }

        void jsM(final String js) { runOnUiThread(() -> { try { web.evaluateJavascript(js, null); } catch (Throwable t) { } }); }

        String mFetchPage(int p) {
            String name = pName(p);
            String[] urls = new String[]{
                "https://cdn.jsdelivr.net/gh/QuranHub/quran-pages-images@main/ayat/hafs/" + p + ".png",
                "https://raw.githubusercontent.com/QuranHub/quran-pages-images/main/ayat/hafs/" + p + ".png"
            };
            String last = "net";
            for (int u = 0; u < urls.length; u++) {
                for (int attempt = 0; attempt < 2; attempt++) {
                    HttpURLConnection cn = null;
                    try {
                        cn = (HttpURLConnection) new URL(urls[u]).openConnection();
                        cn.setConnectTimeout(12000);
                        cn.setReadTimeout(25000);
                        cn.setInstanceFollowRedirects(true);
                        cn.setRequestProperty("User-Agent", "NoorApp/1.11");
                        int code = cn.getResponseCode();
                        if (code != 200) { last = "http"; continue; }
                        InputStream in = cn.getInputStream();
                        ByteArrayOutputStream bo = new ByteArrayOutputStream();
                        byte[] buf = new byte[8192];
                        int n, total = 0;
                        while ((n = in.read(buf)) > 0) { bo.write(buf, 0, n); total += n; if (total > 3000000) break; }
                        try { in.close(); } catch (Throwable t) { }
                        byte[] data = bo.toByteArray();
                        if (data.length < 20000 || (data[0] & 0xff) != 0x89 || data[1] != 0x50) { last = "bad"; continue; }
                        java.io.File tmp = new java.io.File(mDir(), name + ".part");
                        java.io.FileOutputStream fo = new java.io.FileOutputStream(tmp);
                        fo.write(data);
                        fo.flush();
                        fo.close();
                        java.io.File dst = mFile(p);
                        if (dst.exists()) dst.delete();
                        if (!tmp.renameTo(dst)) { last = "io"; continue; }
                        return null;
                    } catch (java.net.UnknownHostException e) { last = "net"; }
                    catch (java.net.SocketTimeoutException e) { last = "net"; }
                    catch (java.io.IOException e) { last = "net"; }
                    catch (Throwable t) { last = "io"; }
                    finally { if (cn != null) { try { cn.disconnect(); } catch (Throwable t) { } } }
                }
            }
            return last;
        }
    }

    @Override public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        if (code == 2) {
            boolean ok = res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED;
            if (ok) requestLocation();
            else jsLocError("لم يُسمح بالوصول للموقع. فعّله من إعدادات التطبيق");
        }
    }
}
