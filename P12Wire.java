package org.labelforge.studio;

import java.util.ArrayDeque;
import java.util.Arrays;

/** Android-free packet framing so both drivers can share regression vectors. */
final class P12Wire {
 static final int RASTER_PAUSE_MS = 6;
 static final int RESERVE_MS = 22 - RASTER_PAUSE_MS;
 static int pause(int ms){
  if(ms<6||ms>9)throw new IllegalArgumentException("Invalid P12 packet delay");
  return ms;
 }
 static int reserve(int ms){return 22-pause(ms);}
 static byte[] hex(String s) {
  byte[] b=new byte[s.length()/2];
  for(int i=0;i<b.length;i++)b[i]=(byte)Integer.parseInt(s.substring(i*2,i*2+2),16);
  return b;
 }
 static void append(ArrayDeque<byte[]> packets,byte[] raster) {
  int w=raster.length/12;
  if(w<96||w>2400||raster.length%12!=0)throw new IllegalArgumentException("Invalid dimensions");
  boolean ink=false;
  for(byte value:raster)if(value!=0){ink=true;break;}
  if(!ink)throw new IllegalArgumentException("Empty label");
  for(String s:"1f1138 1f11111f11121f11091f1113 1f1109 1f11191f1111 1f1119 1f1107".split(" "))packets.add(hex(s));
  packets.add(new byte[]{27,64,29,118,48,0,12,0,(byte)w,(byte)(w>>8)});
  for(int i=0;i<raster.length;i+=20)packets.add(Arrays.copyOfRange(raster,i,Math.min(i+20,raster.length)));
  packets.add(hex("1b640d1b640d"));
  packets.add(new byte[0]);
 }
}
