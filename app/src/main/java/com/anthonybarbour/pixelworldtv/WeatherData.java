package com.anthonybarbour.pixelworldtv.liveplus;

import android.content.Context;
import android.os.SystemClock;
import android.webkit.WebResourceResponse;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import java.util.concurrent.Semaphore;

/** Fixed NWS origin; response-controlled links are validated, then rebuilt. */
final class WeatherData {
    private static final String HOST = "https://api.weather.gov";
    private static final Semaphore ACTIVE = new Semaphore(1);
    private static Cache previous;
    private static final class Cache {
        String zip,grid,city,station;
        JSONObject forecast, current;
        long nextForecast,nextCurrent,pointAt;
    }
    static WebResourceResponse get(Context context,String zip) {
        if(!ACTIVE.tryAcquire())return FeedHttp.reply(503,"Forecast busy");
        try{
            String pt=ZipAreas.point(context,zip);
            if(pt==null)return FeedHttp.reply(404,"Unsupported ZIP area");
            long now=SystemClock.elapsedRealtime();
            Cache c=previous;
            if(c==null || !c.zip.equals(zip) || now-c.pointAt>86400000){
                JSONObject data=FeedHttp.json(HOST+"/points/"+pt,128000);
                JSONObject props=data==null?null:data.optJSONObject("properties");
                if(props==null)return FeedHttp.reply(503,"Location unavailable");
                String path=props.optString("forecast");
                if(!path.matches("https://api[.]weather[.]gov/gridpoints/[A-Z]{3}/[0-9]{1,4},[0-9]{1,4}/forecast"))
                    return FeedHttp.reply(503,"Forecast area unavailable");
                c=new Cache();c.zip=zip;c.pointAt=now;
                c.grid=path.substring(HOST.length(),path.length()-"/forecast".length());
                JSONObject rel=props.optJSONObject("relativeLocation");
                JSONObject names=rel==null?null:rel.optJSONObject("properties");
                c.city="ZIP "+zip;
                if(names!=null && names.optString("city").trim().length()>0 &&
                    names.optString("state").matches("[A-Z]{2}")){
                    String city=names.optString("city").trim();
                    c.city=city.substring(0,Math.min(city.length(),50))+", "+names.optString("state");
                }
                previous=c;
            }
            if(now>=c.nextForecast){
                JSONObject f=FeedHttp.json(HOST+c.grid+"/forecast",128000);
                JSONObject p=f==null?null:f.optJSONObject("properties");
                if(p!=null&&p.optJSONArray("periods")!=null)c.forecast=f;
                c.nextForecast=now+(p==null?300000:1800000);
            }
            if(now>=c.nextCurrent){
                if(c.station==null){
                    JSONObject list=FeedHttp.json(HOST+c.grid+"/stations",550000);
                    JSONArray features=list==null?null:list.optJSONArray("features");
                    if(features!=null) for(int i=0;i<Math.min(12,features.length());i++){
                        JSONObject row=features.optJSONObject(i),p=row==null?null:row.optJSONObject("properties");
                        String id=p==null?"":p.optString("stationIdentifier");
                        if(id.matches("[A-Z0-9]{3,8}")){c.station=id;break;}
                    }
                }
                JSONObject obs=c.station==null?null:FeedHttp.json(HOST+"/stations/"+c.station+"/observations/latest",96000);
                JSONObject obsProps=obs==null?null:obs.optJSONObject("properties");
                if(obsProps!=null)c.current=obsProps;
                c.nextCurrent=now+(obsProps==null?300000:600000);
            }
            JSONObject combined=new JSONObject();
            combined.put("place",c.city);
            combined.put("station",c.station==null?"":c.station);
            combined.put("forecast",c.forecast==null?JSONObject.NULL:c.forecast);
            combined.put("current",c.current==null?JSONObject.NULL:c.current);
            return FeedHttp.data("application/json",combined.toString().getBytes(java.nio.charset.StandardCharsets.UTF_8));
        } catch(JSONException ex){return FeedHttp.reply(503,"Weather unavailable");}
        finally {ACTIVE.release();}
    }
}
