package com.anthonybarbour.pixelworldtv.liveplus;

import android.app.Activity;
import android.app.UiModeManager;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.res.Configuration;
import android.provider.Settings;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.View;
import android.app.AlertDialog;
import android.text.InputFilter;
import android.text.InputType;
import android.view.WindowManager;
import android.widget.EditText;
import android.widget.FrameLayout;

/** Remote-controlled dashboard; the screen-on request is limited to foreground viewing. */
public final class MainActivity extends Activity {
    private PixelScene scene;
    private AlertDialog nameDialog, idleDialog;
    private static final String IDLE_PROMPT = "idle_setup_prompt_shown_v1";
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        scene = new PixelScene(this, false, this::showNameDialog, this::showIdleSetup, this::showForecastLocation);
        setContentView(scene);
        fullscreen();
        UiModeManager ui = (UiModeManager)getSystemService(UI_MODE_SERVICE);
        if (ui != null && ui.getCurrentModeType() == Configuration.UI_MODE_TYPE_TELEVISION &&
                !getPreferences(MODE_PRIVATE).getBoolean(IDLE_PROMPT, false)) {
            scene.post(() -> {
                if (isFinishing() || isDestroyed()) return;
                getPreferences(MODE_PRIVATE).edit().putBoolean(IDLE_PROMPT, true).apply();
                showIdleSetup();
            });
        }
    }
    private void showIdleSetup() {
        if (isFinishing() || isDestroyed() || (idleDialog != null && idleDialog.isShowing())) return;
        idleDialog = new AlertDialog.Builder(this).setTitle("Use Pixel World when your TV is idle?")
            .setMessage("If your TV lets you choose a screen saver, select Pixel World TV Beta in TV settings. The TV controls when it starts. You can also preview it here without changing anything.")
            .setPositiveButton("Open TV settings", (dialog, which) -> openDreamSettings())
            .setNeutralButton("Preview", (dialog, which) -> startActivity(new Intent(this, IdlePreviewActivity.class)))
            .setNegativeButton("Not now", null).create();
        idleDialog.setOnDismissListener(dialog -> { if (idleDialog == dialog) idleDialog = null; if (scene != null) scene.requestFocus(); });
        idleDialog.show();
    }
    private void openDreamSettings() {
        try { startActivity(new Intent(Settings.ACTION_DREAM_SETTINGS)); }
        catch (ActivityNotFoundException | SecurityException blocked) {
            idleDialog = new AlertDialog.Builder(this).setTitle("No screen saver shortcut on this TV")
                .setMessage("Look for Screen saver or Ambient mode in your TV settings. If Pixel World TV Beta isn’t listed, you can still launch the dashboard manually. Preview does not enable automatic idle mode.")
                .setPositiveButton("Done", null)
                .setNeutralButton("Preview", (dialog, which) -> startActivity(new Intent(this, IdlePreviewActivity.class))).create();
            idleDialog.setOnDismissListener(dialog -> { if (idleDialog == dialog) idleDialog = null; if (scene != null) scene.requestFocus(); });
            idleDialog.show();
        }
    }
    private void showNameDialog() {
        if (isFinishing() || (nameDialog != null && nameDialog.isShowing())) return;
        EditText input = new EditText(this);
        input.setSingleLine(true);
        input.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_CAP_WORDS);
        input.setFilters(new InputFilter[]{new InputFilter.LengthFilter(DashboardName.MAX_LENGTH * 2)});
        input.setHint("Example: Alex");
        String saved = DashboardName.get(this);
        input.setText(saved);
        input.setSelection(input.length());
        FrameLayout field = new FrameLayout(this);
        int padding = (int)(24 * getResources().getDisplayMetrics().density);
        field.setPadding(padding, 0, padding, 0);
        field.addView(input, new FrameLayout.LayoutParams(-1, -2));
        nameDialog = new AlertDialog.Builder(this).setTitle("Name your Pixel World")
            .setMessage("Enter a name, then use the remote to choose Save. Leave it blank for Pixel World.")
            .setView(field).setNegativeButton("Cancel", null)
            .setPositiveButton("Save", (dialog, which) -> {
                DashboardName.save(this, input.getText().toString());
                if (scene != null) scene.updateDashboardName();
            }).create();
        nameDialog.setOnDismissListener(dialog -> { nameDialog = null; if (scene != null) scene.requestFocus(); });
        if (nameDialog.getWindow() != null)
            nameDialog.getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_STATE_ALWAYS_VISIBLE);
        nameDialog.show();
        input.requestFocus();
    }
    private void showForecastLocation() {
        if(isFinishing()||isDestroyed())return;
        EditText input=new EditText(this);
        input.setSingleLine(true);
        input.setInputType(InputType.TYPE_CLASS_NUMBER);
        input.setFilters(new InputFilter[]{new InputFilter.LengthFilter(5)});
        input.setText(ZipAreas.saved(this));
        input.selectAll();
        FrameLayout field=new FrameLayout(this);
        int pad=(int)(24*getResources().getDisplayMetrics().density);
        field.setPadding(pad,0,pad,0);
        field.addView(input,new FrameLayout.LayoutParams(-1,-2));
        AlertDialog loc=new AlertDialog.Builder(this).setTitle("Forecast location")
            .setMessage("Enter a five-digit U.S. ZIP code. The TV uses its approximate area, not GPS or a street address.")
            .setView(field).setNegativeButton("Cancel",null).setPositiveButton("Save",null).create();
        loc.setOnDismissListener(d -> { if(scene!=null)scene.requestFocus(); });
        loc.show();
        loc.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(v -> {
            String zip=input.getText().toString();
            if(ZipAreas.point(this,zip)==null){input.setError("Enter a supported five-digit ZIP");return;}
            ZipAreas.save(this,zip);
            if(scene!=null)scene.updateForecastLocation();
            loc.dismiss();
        });
        if(loc.getWindow()!=null)loc.getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_STATE_ALWAYS_VISIBLE);
        input.requestFocus();
    }
    private void fullscreen() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
    }
    @Override public void onWindowFocusChanged(boolean focus) { super.onWindowFocusChanged(focus); if (focus) fullscreen(); }
    @Override protected void onResume() {
        super.onResume(); getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); if (scene != null) { scene.resumeScene(); }
    }
    @Override protected void onPause() {
        getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); if (scene != null) { scene.pauseScene(); } super.onPause();
    }
    @Override protected void onDestroy() { if (nameDialog != null) nameDialog.dismiss(); if (idleDialog != null) idleDialog.dismiss(); if (scene != null) { scene.dispose(); scene = null; } super.onDestroy(); }
    @Override public void onBackPressed() {
        if (scene == null) { finish(); return; }
        scene.evaluateJavascript("window.pixelBack ? window.pixelBack() : false", value -> { if (!"true".equals(value)) finish(); });
    }
    @Override public boolean dispatchKeyEvent(KeyEvent event) {
        String key;
        switch (event.getKeyCode()) {
            case KeyEvent.KEYCODE_DPAD_LEFT: key="ArrowLeft"; break;
            case KeyEvent.KEYCODE_DPAD_RIGHT: key="ArrowRight"; break;
            case KeyEvent.KEYCODE_DPAD_UP: key="ArrowUp"; break;
            case KeyEvent.KEYCODE_DPAD_DOWN: key="ArrowDown"; break;
            case KeyEvent.KEYCODE_DPAD_CENTER: case KeyEvent.KEYCODE_ENTER: key="Enter"; break;
            default: return super.dispatchKeyEvent(event);
        }
        if (event.getAction()==KeyEvent.ACTION_DOWN && event.getRepeatCount()==0 && scene!=null)
            scene.evaluateJavascript("window.pixelKey && window.pixelKey('"+key+"')",null);
        return true;
    }
}
