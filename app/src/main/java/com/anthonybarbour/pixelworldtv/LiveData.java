package com.anthonybarbour.pixelworldtv.liveplus;
import android.webkit.WebResourceResponse;
import java.net.URL;
import javax.net.ssl.HttpsURLConnection;
import java.io.*;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import java.net.SocketTimeoutException;

final class LiveData {
  // Identify the app honestly instead of using Android's generic Dalvik default.
  private static final String USER_AGENT="PixelWorldTV/0.5.0 (weather dashboard)";
  private static final java.util.concurrent.Semaphore FEED_SLOTS =
      new java.util.concurrent.Semaphore(2, true);
  static WebResourceResponse get(String path) {
    if (!FEED_SLOTS.tryAcquire()) return failure("busy");
    try { return fetch(path); }
    finally { FEED_SLOTS.release(); }
  }
  private static WebResourceResponse fetch(String path) {
    String[] reason={"unavailable"};
    String url=null, mime=null;
    if ("/live/extra/satellite".equals(path)) {
      url="https://cdn.star.nesdis.noaa.gov/GOES19/ABI/SECTOR/cgl/GEOCOLOR/600x600.jpg";mime="image/jpeg";
    } else if ("/live/extra/aurora".equals(path)) {
      url="https://services.swpc.noaa.gov/images/aurora-forecast-northern-hemisphere.jpg";mime="image/jpeg";
    } else if (path.startsWith("/live/radar/")) {
      String station=path.substring("/live/radar/".length());
      if (station.matches("[KPRT][A-Z]{3}|CONUS")) {
        String base="https://radar.weather.gov/ridge/standard/"+station;
        // State radars use a separate upstream from the GOES satellite tile.
        // The old 6.5 s timeouts made valid frames fail on slow requests.
        WebResourceResponse radar=load(base+"_0.gif","image/gif",13000,13000,"Latest frame",reason);
        if(radar!=null)return radar;
        // Do not retry a denied or rate-limited provider request.
        if ("http-401".equals(reason[0]) || "http-403".equals(reason[0]) ||
            "http-429".equals(reason[0])) return failure(reason[0]);
        radar=load(base+"_1.gif","image/gif",9500,9500,"Previous frame",reason);
        return radar!=null?radar:failure(reason[0]);
      }
    }
    WebResourceResponse response=load(url,mime,6500,6500,null,reason);
    return response!=null?response:failure(reason[0]);
  }
  private static WebResourceResponse load(String url,String mime,int connectMs,int readMs,String radarFrame,String[] reason) {
    HttpsURLConnection c=null;
    if (url!=null) try {
      c=(HttpsURLConnection)new URL(url).openConnection();c.setInstanceFollowRedirects(false);c.setConnectTimeout(connectMs);c.setReadTimeout(readMs);
      c.setRequestProperty("User-Agent",USER_AGENT);
      if(radarFrame!=null){
        c.setUseCaches(false);
        c.setRequestProperty("Accept","image/gif");
      }
      int status=c.getResponseCode();
      if(status!=200){
        reason[0]=status>=300 && status<=599 ? "http-"+status : "upstream";
        return null;
      }
      reason[0]="image";
      String contentType=c.getContentType();
      if(contentType==null || !mime.equalsIgnoreCase(contentType.split(";",2)[0].trim()))return null;
      int maxBytes=2500000;
      if(c.getContentLengthLong()>maxBytes)return null;
      try(InputStream in=c.getInputStream(); ByteArrayOutputStream out=new ByteArrayOutputStream()) {
        byte[] buf=new byte[8192];int count;
        long deadline=android.os.SystemClock.elapsedRealtime()+readMs;
        while((count=in.read(buf))!=-1) { if(out.size()+count>maxBytes)return null;if(android.os.SystemClock.elapsedRealtime()>deadline){reason[0]="timeout";return null;}out.write(buf,0,count); }
        java.util.Map<String,String> headers=new java.util.HashMap<>();
        headers.put("Cache-Control","no-store");
        byte[] result=out.toByteArray();
        if(radarFrame!=null){
          // Never hand an HTML error page or truncated/non-GIF payload to WebView as radar.
          if(result.length<14 || result[0]!='G' || result[1]!='I' || result[2]!='F' || result[3]!='8' ||
            (result[4]!='7' && result[4]!='9') || result[5]!='a' ||
            result[result.length-1]!=0x3b)return null;
          headers.put("X-Pixel-Radar-Frame",radarFrame);
        }
        if ("image/jpeg".equals(mime) && (result.length < 4 ||
            (result[0]&255)!=255 || (result[1]&255)!=216 ||
            (result[result.length-2]&255)!=255 || (result[result.length-1]&255)!=217)) return null;
        BitmapFactory.Options bounds=new BitmapFactory.Options();
        bounds.inJustDecodeBounds=true;
        BitmapFactory.decodeByteArray(result,0,result.length,bounds);
        if(bounds.outWidth<1 || bounds.outHeight<1 ||
            bounds.outWidth>4096 || bounds.outHeight>4096 ||
            (long)bounds.outWidth*bounds.outHeight>8000000) return null;
        String served=mime;
        // Normalize a validated static GIF to PNG for consistent TV WebView rendering.
        if(radarFrame!=null){
          // Standard radar frames are 600px wide; cap the full pixel allocation, too.
          if((long)bounds.outWidth*bounds.outHeight>1000000)return null;
          Bitmap bitmap=BitmapFactory.decodeByteArray(result,0,result.length);
          if(bitmap==null)return null;
          try(ByteArrayOutputStream png=new ByteArrayOutputStream()){
            if(!bitmap.compress(Bitmap.CompressFormat.PNG,100,png) || png.size()>2500000)return null;
            result=png.toByteArray();
          }finally{bitmap.recycle();}
          served="image/png";
        }
        headers.put("Content-Type",served);
        headers.put("X-Content-Type-Options","nosniff");
        long updated=c.getLastModified();
        if(updated>0)headers.put("X-Pixel-Modified",Long.toString(updated));
        return new WebResourceResponse(served,null,200,"OK",headers,new ByteArrayInputStream(result));
      }
    } catch(SocketTimeoutException ignored){reason[0]="timeout";} catch(IOException|SecurityException ignored){reason[0]="network";} finally {if(c!=null)c.disconnect();}
    return null;
  }
  private static WebResourceResponse failure(String reason){return new WebResourceResponse("text/plain","UTF-8",503,"Feed unavailable",java.util.Collections.singletonMap("X-Pixel-Feed-Status",reason),new ByteArrayInputStream(new byte[0]));}
}
