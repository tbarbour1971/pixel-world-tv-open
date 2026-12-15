package com.anthonybarbour.pixelworldtv.liveplus;
import android.content.Context;
import org.json.JSONObject;
import android.webkit.*;
import java.io.ByteArrayInputStream;
import java.util.HashMap;
import java.util.Map;

/** Offline asset-only WebView shared by the launcher and the OS-selected dream. */
final class PixelScene extends WebView {
    private boolean active = false;
    private boolean ready = false;
    PixelScene(Context context, boolean dream, Runnable rename, Runnable idleSetup, Runnable forecastSetup) {
        super(context);
        setBackgroundColor(dream ? 0xff000000 : 0xff10161d);
        WebSettings s = getSettings();
        s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false); s.setAllowContentAccess(false);
        s.setBlockNetworkLoads(true); s.setGeolocationEnabled(false);
        s.setJavaScriptCanOpenWindowsAutomatically(false); s.setSupportMultipleWindows(false);
        s.setMediaPlaybackRequiresUserGesture(true);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW); s.setTextZoom(100);
        setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                android.net.Uri uri=request.getUrl();
                String path=uri.getEncodedPath();
                if (!"https".equals(uri.getScheme()) || !"pixel.local".equals(uri.getEncodedAuthority()) ||
                    !"GET".equals(request.getMethod()) || uri.getFragment()!=null || path==null) return blocked();
                if (path.startsWith("/live/")){
                    if(request.isForMainFrame()||uri.getQuery()!=null)return blocked();
                    if(path.matches("/live/weather/[0-9]{5}")){
                        String zip=path.substring("/live/weather/".length());
                        if(!ZipAreas.saved(context).equals(zip))return blocked();
                        return WeatherData.get(context,zip);
                    }
                    if("/live/news/nist".equals(path))return FeedHttp.news();
                    return LiveData.get(path);
                }
                if(request.isForMainFrame()?(!"/index.html".equals(path)|| !(uri.getQuery()==null||"dream=1".equals(uri.getEncodedQuery()))):uri.getQuery()!=null)
                    return blocked();
                if(!path.matches("/(?:index[.]html|(?:style|fonts|tv|customization)[.]css|(?:idle-pose|dashboard-name|offline|radar-stations|usccb-2027|daily-tiles|tiles|forecast|news|customization)[.]js|fonts/font-[0-4][.]ttf)"))
                    return blocked();
                String mime=path.endsWith(".css")?"text/css":path.endsWith(".js")?"application/javascript":path.endsWith(".ttf")?"font/ttf":"text/html";
                try {
                    Map<String,String> headers=new HashMap<>();
                    headers.put("Content-Type",mime);
                    headers.put("X-Content-Type-Options","nosniff");
                    if (mime.equals("text/html"))
                        headers.put("Content-Security-Policy", "default-src 'none'; style-src 'self' 'unsafe-inline'; font-src 'self'; script-src 'self'; img-src 'self' blob:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
                    return new WebResourceResponse(mime,"UTF-8",200,"OK",headers,context.getAssets().open(path.substring(1)));
                } catch (java.io.IOException ignored){return blocked();}

            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                if (rename != null && request.isForMainFrame() && "pixel-world://rename".equals(request.getUrl().toString()))
                    view.post(rename);
                if (idleSetup != null && request.isForMainFrame() && "pixel-world://idle-setup".equals(request.getUrl().toString()))
                    view.post(idleSetup);
                if (forecastSetup != null && request.isForMainFrame() && "pixel-world://forecast-setup".equals(request.getUrl().toString()))
                    view.post(forecastSetup);
                return true;
            }
            @Override public void onPageFinished(WebView view, String url) { ready = true; updateDashboardName(); updateForecastLocation(); sync(); }
        });
        loadUrl("https://pixel.local/index.html" + (dream ? "?dream=1" : ""));
    }
    private static WebResourceResponse blocked(){
        return new WebResourceResponse("text/plain","UTF-8",403,"Blocked",java.util.Collections.singletonMap("X-Content-Type-Options","nosniff"),new ByteArrayInputStream(new byte[0]));
    }
    private void sync() { if (ready) evaluateJavascript(active ? "window.pixelResume && window.pixelResume()" : "window.pixelPause && window.pixelPause()", null); }
    void updateDashboardName() {
        if (ready) evaluateJavascript("window.pixelSetDashboardName && window.pixelSetDashboardName(" +
            JSONObject.quote(DashboardName.get(getContext())) + ")", null);
    }
    void updateForecastLocation() {
        if(ready) evaluateJavascript("window.pixelSetWeatherZip && window.pixelSetWeatherZip("+
            JSONObject.quote(ZipAreas.saved(getContext()))+")",null);
    }
    void resumeScene() { active = true; onResume(); updateDashboardName(); updateForecastLocation(); sync(); }
    void pauseScene() { active = false; sync(); onPause(); }
    void dispose() { active = false; stopLoading(); destroy(); }
}
