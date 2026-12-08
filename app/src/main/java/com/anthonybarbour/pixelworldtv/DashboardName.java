package com.anthonybarbour.pixelworldtv.liveplus;

import android.content.Context;

final class DashboardName {
    private static final String PREFS = "pixel-world-settings";
    static final int MAX_LENGTH = 28;

    static String clean(String value) {
        if (value == null) return "";
        String trimmed = value.replaceAll("[\\p{Cc}\\p{Cf}]", "").replaceAll("[\\p{Z}\\s]+", " ").trim();
        int count = trimmed.codePointCount(0, trimmed.length());
        return count <= MAX_LENGTH ? trimmed : trimmed.substring(0, trimmed.offsetByCodePoints(0, MAX_LENGTH)).trim();
    }
    static String get(Context context) {
        return clean(context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("dashboardName", ""));
    }
    static void save(Context context, String name) {
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString("dashboardName", clean(name)).apply();
    }
}
