package com.anthonybarbour.pixelworldtv.liveplus;

import android.app.Activity;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.View;

/** Preview only: never requests the system to start or select a screen saver. */
public final class IdlePreviewActivity extends Activity {
    private PixelScene scene;
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN |
            View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        scene = new PixelScene(this, true, null, null, null);
        setContentView(scene);
    }
    @Override protected void onResume() { super.onResume(); if (scene != null) scene.resumeScene(); }
    @Override protected void onPause() { if (scene != null) scene.pauseScene(); super.onPause(); }
    @Override protected void onDestroy() { if (scene != null) { scene.dispose(); scene = null; } super.onDestroy(); }
    @Override public boolean dispatchKeyEvent(KeyEvent event) {
        if (event.getAction() == KeyEvent.ACTION_DOWN) { finish(); return true; }
        return super.dispatchKeyEvent(event);
    }
    @Override public boolean dispatchTouchEvent(MotionEvent event) {
        if (event.getActionMasked() == MotionEvent.ACTION_DOWN) { finish(); return true; }
        return super.dispatchTouchEvent(event);
    }
}
