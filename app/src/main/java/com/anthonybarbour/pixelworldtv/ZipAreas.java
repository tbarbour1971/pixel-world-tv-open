package com.anthonybarbour.pixelworldtv.liveplus;

import android.content.Context;
import java.io.InputStream;
import java.io.BufferedInputStream;
import java.io.DataInputStream;
import java.io.IOException;
import java.util.Locale;

/** Public Census ZIP-tabulation-area centers. No device location lookup. */
final class ZipAreas {
    static final String DEFAULT = "48226";
    private static final int[][] POINTS = new int[3][];
    private ZipAreas() {}
    static String saved(Context context) {
        String s=context.getSharedPreferences("pixel-weather",0).getString("zip",DEFAULT);
        return s != null && s.matches("[0-9]{5}") ? s : DEFAULT;
    }
    static void save(Context context,String zip) {
        context.getSharedPreferences("pixel-weather",0).edit().putString("zip",zip).apply();
    }
    static synchronized String point(Context context,String zip) {
        if (zip == null || !zip.matches("[0-9]{5}")) return null;
        if (POINTS[0] == null) {
            try (InputStream raw=context.getAssets().open("zcta-centers.bin");
                 DataInputStream in=new DataInputStream(new BufferedInputStream(raw))) {
                int n=in.readInt();
                if (n<30000 || n>38000) return null;
                int[][] a=new int[3][n];
                int prior=-1;
                for(int i=0;i<n;i++){
                    int code=in.readInt(),lat=in.readInt(),lon=in.readInt();
                    if(code<=prior||code>99999||lat< -900000||lat>900000||lon< -1800000||lon>1800000) return null;
                    a[0][i]=code;a[1][i]=lat;a[2][i]=lon;prior=code;
                }
                if(in.read()!=-1)return null;
                for(int j=0;j<3;j++)POINTS[j]=a[j];
            } catch(IOException ex) {return null;}
        }
        int i=java.util.Arrays.binarySearch(POINTS[0],Integer.parseInt(zip));
        if(i<0)return null;
        return String.format(Locale.US,"%.4f,%.4f",POINTS[1][i]/10000.0,POINTS[2][i]/10000.0);
    }
}
