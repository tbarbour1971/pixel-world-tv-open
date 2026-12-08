package com.anthonybarbour.pixelworldtv.liveplus;

import android.os.SystemClock;
import android.webkit.WebResourceResponse;
import org.json.JSONObject;
import org.json.JSONException;
import java.io.*;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import javax.net.ssl.HttpsURLConnection;

final class FeedHttp {
    static final String AGENT="PixelWorldTV/0.5.0 (weather dashboard)";
    private static final String NEWS="https://www.nist.gov/news-events/news/rss.xml";
    private static final java.util.concurrent.Semaphore NEWS_SLOT=new java.util.concurrent.Semaphore(1);
    private FeedHttp(){}
    static JSONObject json(String url,int max){
        if(!url.startsWith("https://api.weather.gov/"))return null;
        byte[] body=read(url,"application/geo+json",max);
        if(body==null)return null;
        try{return new JSONObject(new String(body,StandardCharsets.UTF_8));}
        catch(JSONException ignored){return null;}
    }
    static WebResourceResponse news(){
        if(!NEWS_SLOT.tryAcquire())return reply(503,"News busy");
        try{
            byte[] body=read(NEWS,"application/rss+xml",300000);
            return body==null?reply(503,"News unavailable"):data("text/plain",body);
        } finally{NEWS_SLOT.release();}
    }
    private static byte[] read(String url,String accept,int max){
        HttpsURLConnection c=null;
        try{
            c=(HttpsURLConnection)new URL(url).openConnection();
            c.setInstanceFollowRedirects(false);
            c.setConnectTimeout(6500);c.setReadTimeout(6500);
            c.setRequestProperty("User-Agent",AGENT);
            c.setRequestProperty("Accept",accept);
            if(c.getResponseCode()!=200 || c.getContentLengthLong()>max)return null;
            String ct=c.getContentType();
            String mime=ct==null?"":ct.split(";",2)[0].trim().toLowerCase(java.util.Locale.US);
            if("application/geo+json".equals(accept)){
                if(!"application/geo+json".equals(mime)&&!"application/json".equals(mime))return null;
            }else if(!"application/rss+xml".equals(mime)&&!"application/xml".equals(mime)&&!"text/xml".equals(mime))return null;
            long limit=SystemClock.elapsedRealtime()+6500;
            try(InputStream in=c.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){
                byte[] buf=new byte[4096];int n;
                while((n=in.read(buf))!=-1){
                    if(n+out.size()>max||SystemClock.elapsedRealtime()>limit)return null;
                    out.write(buf,0,n);
                }
                return out.toByteArray();
            }
        }catch(IOException|SecurityException ignored){return null;}
        finally{if(c!=null)c.disconnect();}
    }
    static WebResourceResponse data(String type,byte[] body){
        HashMap<String,String> headers=new HashMap<>();
        headers.put("Content-Type",type);headers.put("X-Content-Type-Options","nosniff");
        headers.put("Cache-Control","no-store");
        return new WebResourceResponse(type,"UTF-8",200,"OK",headers,new ByteArrayInputStream(body));
    }
    static WebResourceResponse reply(int code,String reason) {
        return new WebResourceResponse("text/plain","UTF-8",code,reason,
            java.util.Collections.singletonMap("X-Content-Type-Options","nosniff"),
            new ByteArrayInputStream(new byte[0]));
    }
}
