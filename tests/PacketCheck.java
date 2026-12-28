package org.labelforge.studio;
import java.util.ArrayDeque;
public class PacketCheck {
 public static void main(String[] args)throws Exception {
  if(P12Wire.RASTER_PAUSE_MS!=6||P12Wire.RESERVE_MS!=16)throw new AssertionError();
  for(int ms=6;ms<=9;ms++)if(P12Wire.pause(ms)+P12Wire.reserve(ms)!=22)throw new AssertionError();
  for(int ms:new int[]{5,10,22})try{P12Wire.pause(ms);throw new AssertionError();}catch(IllegalArgumentException ok){}
  ArrayDeque<byte[]> frames=new ArrayDeque<>();
  for(int length:new int[]{0,1151,1152,1153,28812}){
   byte[] bad=new byte[length];
   if(length!=0&&length!=1152)bad[0]=1;
   try{P12Wire.append(frames,bad);throw new AssertionError();}
   catch(IllegalArgumentException expected){if(!frames.isEmpty())throw new AssertionError();}
  }
  P12Wire.append(frames,System.in.readAllBytes());
  for(byte[] frame:frames){System.out.write(frame.length);System.out.write(frame);}
  System.out.flush();
 }
}
