package com.anthonybarbour.pixelworldtv.liveplus;
import android.service.dreams.DreamService;

/** Only Android's DreamManager can bind this service. No self-start or idle polling. */
public final class PixelDreamService extends DreamService {
    private PixelScene scene;
    @Override public void onAttachedToWindow() {
        super.onAttachedToWindow();
        setInteractive(false); // framework exits on first input; do not consume remote events
        setFullscreen(true);
        setScreenBright(false); // let the system dim; no bright-screen/wake override
        scene = new PixelScene(this, true, null, null, null);
        setContentView(scene);
    }
    @Override public void onDreamingStarted() {
        super.onDreamingStarted(); if (scene != null) scene.resumeScene();
    }
    @Override public void onDreamingStopped() {
        if (scene != null) scene.pauseScene(); super.onDreamingStopped();
    }
    @Override public void onDetachedFromWindow() {
        if (scene != null) { scene.dispose(); scene = null; }
        super.onDetachedFromWindow();
    }
}
