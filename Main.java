package org.labelforge.studio;
import android.app.*;
import android.print.*;
import android.bluetooth.*;
import android.bluetooth.le.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.*;
import android.webkit.*;
import android.widget.*;
import android.view.*;
import java.util.*;
import java.io.*;
import org.json.*;

public class Main extends Activity {
 WebView web;
 Handler h=new Handler(Looper.getMainLooper());
 ValueCallback<Uri[]> picker;
 byte[] export;
 BluetoothLeScanner scanner;
 BluetoothGatt link;
 volatile BluetoothSocket serial;
 boolean pairedMode=false, serialReady=false;
 boolean connected(){return tx!=null||serialReady;}
 void paired(BluetoothAdapter a){
  ArrayList<BluetoothDevice> devices=new ArrayList<>();
  ArrayList<String> labels=new ArrayList<>();
  for(BluetoothDevice dev:a.getBondedDevices()){
   if(dev.getType()==BluetoothDevice.DEVICE_TYPE_LE || !isP12(dev.getName()))continue;
   devices.add(dev);labels.add(dev.getName()+" • "+dev.getAddress().substring(12));
  }
  if(devices.isEmpty()){update("No paired Classic devices. Try Connect P12.");return;}
  new AlertDialog.Builder(this).setTitle("Choose paired P12 only").setItems(labels.toArray(new String[0]),(dialog,n)->{
   try{
    BluetoothSocket sock=devices.get(n).createRfcommSocketToServiceRecord(java.util.UUID.fromString("00001101-0000-1000-8000-00805f9b34fb"));
    serial=sock;arm();update("Connecting Classic…");
    new Thread(()->{try{
     sock.connect();
     h.post(()->{if(serial==sock){h.removeCallbacks(timeout);serialReady=true;update("Connected • Classic SPP • print unverified");}});
    }catch(IOException e){h.post(()->{if(serial==sock)close("Classic connection failed");});}}).start();
   }catch(IOException e){close("Classic unavailable");}
  }).setNegativeButton("Cancel",null).show();
 }
 void sendSerial(){
  BluetoothSocket sock=serial;
  ArrayDeque<byte[]> work=new ArrayDeque<>(packets);packets.clear();
  new Thread(()->{
   try{
    OutputStream stream=sock.getOutputStream();
    while(!work.isEmpty()&&sock==serial){
     byte[] data=work.remove();
     if(data.length==0){Thread.sleep(2600);continue;}
     stream.write(data);stream.flush();
     if(data.length<20)Thread.sleep(100);
    }
    h.post(()->{if(sock==serial){busy=false;web.setKeepScreenOn(false);update("Sent via Classic • check printed tape");}});
   }catch(Exception e){h.post(()->{if(sock==serial)close("Classic write failed");});}
  }).start();
 }
 BluetoothGattCharacteristic tx;
 ArrayList<BluetoothDevice> found=new ArrayList<>();
 ArrayAdapter<String> names;
 AlertDialog list;
 ArrayDeque<byte[]> packets=new ArrayDeque<>();
 int feedReserveMs,packetMs=P12Wire.RASTER_PAUSE_MS;
 boolean busy,waiting;
 String log="";
 static final String HOME="https://forge.invalid/";
 void update(String msg){
  log=(log+"\n"+msg); if(log.length()>4000)log=log.substring(log.length()-4000);
  web.evaluateJavascript("window.stateBLE&&stateBLE("+JSONObject.quote(msg)+","+connected()+","+busy+","+JSONObject.quote(log)+")",null);
 }
 public void onCreate(Bundle b){
  super.onCreate(b);
  web=new WebView(this);
  setContentView(web);
  if(Build.VERSION.SDK_INT>=30){
   web.setOnApplyWindowInsetsListener((v,i)->{
    android.graphics.Insets s=i.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
    v.setPadding(s.left,s.top,s.right,s.bottom);return WindowInsets.CONSUMED;
   });
  }
  WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);
  s.setAllowFileAccess(false);s.setAllowContentAccess(false);
  web.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){return true;}
   public WebResourceResponse shouldInterceptRequest(WebView w,WebResourceRequest r){
    String u=r.getUrl().toString();
    if(u.startsWith(HOME)&&u.substring(HOME.length()).matches("[A-Za-z0-9._-]+")){
     String f=u.substring(HOME.length());
     String type=f.endsWith(".js")?"application/javascript":f.endsWith(".woff2")?"font/woff2":f.endsWith(".css")?"text/css":"text/html";
     try{return new WebResourceResponse(type,"UTF-8",getAssets().open(f));}catch(Exception ignored){}
    }
    return new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(new byte[0]));
   }
  });
  web.setWebChromeClient(new WebChromeClient(){
   public boolean onShowFileChooser(WebView w,ValueCallback<Uri[]> c,FileChooserParams p){
    if(picker!=null)picker.onReceiveValue(null);picker=c;
    try{startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"),1);}
    catch(ActivityNotFoundException e){picker=null;c.onReceiveValue(null);update("No document picker available");}
    return true;
   }
  });
  web.addJavascriptInterface(new Bridge(),"Forge");
  web.loadUrl(HOME+"index.html");
 }
 protected void onActivityResult(int code,int result,Intent i){
  super.onActivityResult(code,result,i);
  Uri u=result==RESULT_OK&&i!=null?i.getData():null;
  if(code==1&&picker!=null){picker.onReceiveValue(u==null?null:new Uri[]{u});picker=null;}
  if(code==3&&result==RESULT_OK&&i!=null&&i.getExtras()!=null){
   Object data=i.getExtras().get("data");
   if(data instanceof android.graphics.Bitmap){
    ByteArrayOutputStream image=new ByteArrayOutputStream();
    ((android.graphics.Bitmap)data).compress(android.graphics.Bitmap.CompressFormat.JPEG,95,image);
    web.evaluateJavascript("cameraResult("+JSONObject.quote(android.util.Base64.encodeToString(image.toByteArray(),2))+")",null);
   }else update("Import a photo instead");
  }
  if(code==2){
   if(u!=null)try(OutputStream o=getContentResolver().openOutputStream(u)){o.write(export);update("File saved");}catch(Exception e){update("Save failed");}
   export=null;
  }
 }
 static final String REPOSITORY="rbrtbiehl/LabelForge";
 static final String APK="application/vnd.android.package-archive";
 static final Uri UPDATE_URI=Uri.parse("content://org.labelforge.studio.update/LabelForge.apk");
 static File updateFile(Context context){return new File(context.getCacheDir(),"LabelForge.apk");}
 public static class UpdateFile extends ContentProvider {
  public boolean onCreate(){return true;}
  public String getType(Uri u){return UPDATE_URI.equals(u)?APK:null;}
  public ParcelFileDescriptor openFile(Uri u,String mode)throws FileNotFoundException{
   if(!UPDATE_URI.equals(u)||!"r".equals(mode))throw new FileNotFoundException();
   return ParcelFileDescriptor.open(updateFile(getContext()),ParcelFileDescriptor.MODE_READ_ONLY);
  }
  public android.database.Cursor query(Uri u,String[] projection,String selection,String[] args,String sort){
   if(!UPDATE_URI.equals(u))return null;
   String[] columns=projection==null?new String[]{"_display_name","_size"}:projection;
   android.database.MatrixCursor cursor=new android.database.MatrixCursor(columns);
   android.database.MatrixCursor.RowBuilder row=cursor.newRow();
   for(String col:columns){
    if("_display_name".equals(col))row.add("LabelForge.apk");
    else if("_size".equals(col))row.add(updateFile(getContext()).length());
    else row.add(null);
   }
   return cursor;
  }
  public Uri insert(Uri u,ContentValues v){throw new UnsupportedOperationException();}
  public int delete(Uri u,String s,String[] a){throw new UnsupportedOperationException();}
  public int update(Uri u,ContentValues v,String s,String[] a){throw new UnsupportedOperationException();}
 }
 static void fetch(String address,OutputStream out,int max)throws IOException{
  java.net.URL url=new java.net.URL(address);
  for(int i=0;i<4;i++){
   if(!"https".equals(url.getProtocol())||!Arrays.asList("api.github.com","github.com","release-assets.githubusercontent.com").contains(url.getHost()))throw new IOException();
   java.net.HttpURLConnection conn=(java.net.HttpURLConnection)url.openConnection();
   try{
    conn.setRequestProperty("User-Agent","LabelForge");
    conn.setInstanceFollowRedirects(false);conn.setConnectTimeout(10000);conn.setReadTimeout(20000);
    int status=conn.getResponseCode();
    if(status>=300&&status<400){url=new java.net.URL(url,conn.getHeaderField("Location"));continue;}
    if(status!=200)throw new IOException();
    try(InputStream in=conn.getInputStream()){
     byte[] buf=new byte[8192];int count;
     while((count=in.read(buf))!=-1){
      max-=count;if(max<0)throw new IOException();
      out.write(buf,0,count);
     }
    }
    return;
   }finally{conn.disconnect();}
  }
  throw new IOException();
 }
 static JSONObject latestRelease()throws Exception{
  ByteArrayOutputStream output=new ByteArrayOutputStream();
  fetch("https://api.github.com/repos/"+REPOSITORY+"/releases/latest",output,524288);
  JSONObject data=new JSONObject(output.toString("UTF-8"));
  if(data.optBoolean("draft")||data.optBoolean("prerelease"))throw new IOException();
  return data;
 }
 boolean installing=false;
 void downloadApk(String tag)throws Exception{
  if(!tag.matches("v[0-9]{1,6}[.][0-9]{1,6}[.][0-9]{1,6}"))throw new IOException();
  JSONObject data=latestRelease();
  if(!tag.equals(data.getString("tag_name")))throw new IOException();
  String name="LabelForge-"+tag.substring(1)+".apk",digest="";
  JSONArray assets=data.getJSONArray("assets");
  for(int i=0;i<assets.length();i++){
   JSONObject asset=assets.getJSONObject(i);
   if(name.equals(asset.getString("name")))digest=asset.getString("digest");
  }
  File tmp=File.createTempFile("update",".apk",getCacheDir());
  try{
   java.security.MessageDigest sha=java.security.MessageDigest.getInstance("SHA-256");
   try(OutputStream out=new java.security.DigestOutputStream(new FileOutputStream(tmp),sha)){
    fetch("https://github.com/"+REPOSITORY+"/releases/download/"+tag+"/"+name,out,64*1024*1024);
   }
   StringBuilder actual=new StringBuilder("sha256:");
   for(byte b:sha.digest())actual.append(String.format(Locale.ROOT,"%02x",b&255));
   if(!digest.equals(actual.toString()))throw new IOException();
   PackageManager pm=getPackageManager();
   android.content.pm.PackageInfo next=pm.getPackageArchiveInfo(tmp.getPath(),PackageManager.GET_SIGNATURES);
   android.content.pm.PackageInfo current=pm.getPackageInfo(getPackageName(),PackageManager.GET_SIGNATURES);
   if(next==null||!getPackageName().equals(next.packageName)||!tag.equals("v"+next.versionName)
      ||next.versionCode<=current.versionCode||current.signatures==null||current.signatures.length==0
      ||!Arrays.equals(current.signatures,next.signatures)||!tmp.renameTo(updateFile(this)))throw new IOException();
  }finally{tmp.delete();}
 }
 void installerResult(String msg){
  installing=false;
  if(!isDestroyed())web.evaluateJavascript("installerResult("+JSONObject.quote(msg)+")",null);
 }
 void prepareInstall(String tag){
  if(installing||isDestroyed())return;
  if(busy){installerResult("Finish printing before updating.");return;}
  if(!getPackageManager().canRequestPackageInstalls()){
   installerResult("Allow installs from LabelForge in Android settings, then tap Install again.");
   try{startActivity(new Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,Uri.parse("package:"+getPackageName())));}
   catch(Exception e){installerResult("Installation unavailable. Use GitHub Releases.");}
   return;
  }
  installing=true;
  new Thread(()->{
   try{downloadApk(tag);}
   catch(Exception e){h.post(()->installerResult("Could not verify the APK. Check GitHub Releases."));return;}
   h.post(()->{
    if(busy||!hasWindowFocus()||isDestroyed()){installerResult("Return to the editor after printing and try again.");return;}
    try{
     startActivity(new Intent(Intent.ACTION_VIEW).setDataAndType(UPDATE_URI,APK).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION));
     installerResult("Confirm in the Android installer.");
    }catch(Exception e){installerResult("No installer available. Use GitHub Releases.");}
   });
  }).start();
 }
 public class Bridge{
  @JavascriptInterface public void installUpdate(String tag){h.post(()->prepareInstall(tag));}
  @JavascriptInterface public void releases(){
   h.post(()->{
    try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse("https://github.com/"+REPOSITORY+"/releases")));}
    catch(ActivityNotFoundException e){Toast.makeText(Main.this,"No web browser available",Toast.LENGTH_LONG).show();}
   });
  }
  @JavascriptInterface public void updates(int token){
   new Thread(()->{
    String version="";
    try{version=latestRelease().getString("tag_name");}catch(Exception ignored){}
    String js="updateResult("+token+","+JSONObject.quote(version)+")";
    h.post(()->{if(!isDestroyed())web.evaluateJavascript(js,null);});
   }).start();
  }
  @JavascriptInterface public void paired(int id,String config,String action,String payload){
   new Thread(()->{
    String result="",error="";
    javax.net.ssl.HttpsURLConnection conn=null;
    try{
     if(!Arrays.asList("ai","sync","scan","ocr").contains(action))throw new IOException();
     JSONObject pair=new JSONObject(config);
     String host=pair.getString("host");
     if(!host.matches("(10|127|192[.]168|172[.](1[6-9]|2[0-9]|3[01]))[.][0-9.]+")||host.split("[.]").length!=4)throw new IOException();
     java.security.cert.Certificate cert=java.security.cert.CertificateFactory.getInstance("X.509")
       .generateCertificate(new ByteArrayInputStream(pair.getString("cert").getBytes("UTF-8")));
     java.security.KeyStore keys=java.security.KeyStore.getInstance(java.security.KeyStore.getDefaultType());
     keys.load(null,null);keys.setCertificateEntry("companion",cert);
     javax.net.ssl.TrustManagerFactory trust=javax.net.ssl.TrustManagerFactory.getInstance(javax.net.ssl.TrustManagerFactory.getDefaultAlgorithm());
     trust.init(keys);
     javax.net.ssl.SSLContext tls=javax.net.ssl.SSLContext.getInstance("TLS");
     tls.init(null,trust.getTrustManagers(),null);
     conn=(javax.net.ssl.HttpsURLConnection)new java.net.URL("https://"+host+":18443/"+action).openConnection(java.net.Proxy.NO_PROXY);
     conn.setSSLSocketFactory(tls.getSocketFactory());conn.setInstanceFollowRedirects(false);
     conn.setConnectTimeout(5000);conn.setReadTimeout(125000);
     conn.setDoOutput(true);conn.setRequestProperty("Authorization","Bearer "+pair.getString("token"));
     byte[] data=payload.getBytes("UTF-8");conn.setFixedLengthStreamingMode(data.length);
     try(OutputStream out=conn.getOutputStream()){out.write(data);}
     if(conn.getResponseCode()!=200)throw new IOException();
     try(InputStream in=conn.getInputStream();ByteArrayOutputStream buf=new ByteArrayOutputStream()){
      byte[] chunk=new byte[8192];int n;
      while((n=in.read(chunk))!=-1){if(buf.size()+n>6291456)throw new IOException();buf.write(chunk,0,n);}
      result=buf.toString("UTF-8");
     }
    }catch(Exception e){error="Check the paired server and installed tools.";}
    finally{if(conn!=null)conn.disconnect();}
    String js="pairedReply("+id+","+JSONObject.quote(result)+","+JSONObject.quote(error)+")";
    h.post(()->{if(!isDestroyed())web.evaluateJavascript(js,null);});
   }).start();
  }
  @JavascriptInterface public void ai(int id,String payload){
   new Thread(()->{
    String result="",error="";
    java.net.HttpURLConnection conn=null;
    try{
     boolean stats="stats".equals(payload),generate=!stats&&!payload.isEmpty();
     if(generate && new JSONObject(payload).getString("model").toLowerCase(Locale.ROOT).contains("cloud"))
      throw new IOException("Local models only");
     java.net.URL url=new java.net.URL("http://127.0.0.1:11434/api/"+(stats?"ps":generate?"generate":"tags"));
     conn=(java.net.HttpURLConnection)url.openConnection(java.net.Proxy.NO_PROXY);
     conn.setInstanceFollowRedirects(false);
     conn.setConnectTimeout(4000);conn.setReadTimeout(120000);
     if(generate){
      conn.setDoOutput(true);
      conn.setRequestProperty("Content-Type","application/json");
      try(OutputStream out=conn.getOutputStream()){out.write(payload.getBytes("UTF-8"));}
     }
     if(conn.getResponseCode()!=200)throw new IOException("Model unavailable");
     try(InputStream in=conn.getInputStream();ByteArrayOutputStream output=new ByteArrayOutputStream()){
      byte[] chunk=new byte[8192];int count;
      while((count=in.read(chunk))!=-1){
       if(output.size()+count>1048576)throw new IOException("Response too large");
       output.write(chunk,0,count);
      }
      result=output.toString("UTF-8");
     }
    }catch(Exception e){error="Start local Ollama or use the desktop USB connection on port 11434. "+e.getMessage();}
    finally{if(conn!=null)conn.disconnect();}
    String js="aiReply("+id+","+JSONObject.quote(result)+","+JSONObject.quote(error)+")";
    h.post(()->{if(!isDestroyed())web.evaluateJavascript(js,null);});
   }).start();
  }
  @JavascriptInterface public void reconnect(){h.post(()->{
   if(connected()||busy||link!=null||scanner!=null||serial!=null)return;
   try{
    String address=getPreferences(MODE_PRIVATE).getString("lastBLE","");
    if(!BluetoothAdapter.checkBluetoothAddress(address))return;
    if(Build.VERSION.SDK_INT>=31&&checkSelfPermission("android.permission.BLUETOOTH_CONNECT")!=PackageManager.PERMISSION_GRANTED)return;
    BluetoothAdapter a=getSystemService(BluetoothManager.class).getAdapter();
    if(a!=null&&a.isEnabled())open(a.getRemoteDevice(address));
   }catch(Exception ignored){update("Reconnect unavailable • connect manually");}
  });}
  @JavascriptInterface public void probe(){h.post(()->probeStatus());}
  @JavascriptInterface public void connect(){h.post(()->{if(!busy){if(link!=null||serial!=null)close("Disconnected");else{pairedMode=false;scan();}}});}
  @JavascriptInterface public void classic(){h.post(()->{if(!busy){close("Classic mode");pairedMode=true;scan();}});}
  @JavascriptInterface public void stop(){h.post(()->close("Stopped. Power cycle printer before retrying."));}
  @JavascriptInterface public void systemPrint(String data,int mm,int dots){
   h.post(()->{
    if(busy||probing||dots<96||dots>2400||mm<6||mm>50||data.length()>1048576)return;
    try{
     byte[] pdf=android.util.Base64.decode(data,0);
     int height=Math.round(mm*1000f/25.4f);
     PrintAttributes.MediaSize size=new PrintAttributes.MediaSize("labelforge","LabelForge",Math.round(height*dots/96f),height);
     PrintAttributes opts=new PrintAttributes.Builder().setMediaSize(size).setMinMargins(PrintAttributes.Margins.NO_MARGINS).build();
     getSystemService(PrintManager.class).print("LabelForge",new PrintDocumentAdapter(){
      public void onLayout(PrintAttributes a,PrintAttributes b,CancellationSignal cancel,LayoutResultCallback cb,Bundle extras){
       if(cancel.isCanceled()){cb.onLayoutCancelled();return;}
       cb.onLayoutFinished(new PrintDocumentInfo.Builder("Label.pdf").setPageCount(1).build(),true);
      }
      public void onWrite(PageRange[] ranges,ParcelFileDescriptor dest,CancellationSignal cancel,WriteResultCallback cb){
       try(OutputStream stream=new ParcelFileDescriptor.AutoCloseOutputStream(dest)){
        if(cancel.isCanceled()){cb.onWriteCancelled();return;}
        stream.write(pdf);
       }catch(IOException error){cb.onWriteFailed("Unable to write page");return;}
       if(cancel.isCanceled())cb.onWriteCancelled();else cb.onWriteFinished(new PageRange[]{PageRange.ALL_PAGES});
      }
     },opts);
    }catch(Exception e){update("System printing unavailable. Export PDF.");}
   });
  }
  @JavascriptInterface public void camera(){
   h.post(()->{try{startActivityForResult(new Intent(android.provider.MediaStore.ACTION_IMAGE_CAPTURE),3);}
    catch(Exception e){update("Camera unavailable. Import a photo instead.");}});
  }
  @JavascriptInterface public void beta(int id){
   new Thread(()->{
    String tag="";
    try{
     ByteArrayOutputStream output=new ByteArrayOutputStream();
     fetch("https://api.github.com/repos/"+REPOSITORY+"/releases?per_page=20",output,1048576);
     JSONArray list=new JSONArray(output.toString("UTF-8"));
     for(int i=0;i<list.length();i++){
      JSONObject r=list.getJSONObject(i);
      if(!r.optBoolean("draft")&&r.optBoolean("prerelease")&&r.optString("tag_name").matches("v[0-9]+[.][0-9]+[.][0-9]+-beta[.][0-9]+")){tag=r.getString("tag_name");break;}
     }
    }catch(Exception e){tag="error";}
    String js="betaResult("+id+","+JSONObject.quote(tag)+")";
    h.post(()->{if(!isDestroyed())web.evaluateJavascript(js,null);});
   }).start();
  }
  @JavascriptInterface public void exportFile(String data,String fmt){
   if("bin".equals(fmt)||"zpl".equals(fmt))saveAs(data,"application/octet-stream","Label."+fmt);
   if("pdf".equals(fmt)||"svg".equals(fmt))saveAs(data,"pdf".equals(fmt)?"application/pdf":"image/svg+xml","Label."+fmt);
  }
  @JavascriptInterface public void save(String data,boolean png){
   saveAs(data,png?"image/png":"application/json",png?"Label.png":"LabelForge.json");
  }
  private void saveAs(String data,String mime,String name){h.post(()->{
   if(export!=null)return;
   export=android.util.Base64.decode(data,0);
   try{startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(mime).putExtra(Intent.EXTRA_TITLE,name),2);}
   catch(ActivityNotFoundException e){export=null;update("No document picker available");}
  });}
  @JavascriptInterface public void print(String data){printPaced(data,P12Wire.RASTER_PAUSE_MS);}
  @JavascriptInterface public void printPaced(String data,int ms){h.post(()->send(data,ms));}
 }
 boolean isP12(String name){return name!=null&&java.util.regex.Pattern.compile("(?i)(?<![a-z0-9])P12(?![0-9])").matcher(name).find();}
 void scan(){
  String[] perms=Build.VERSION.SDK_INT>=31?new String[]{"android.permission.BLUETOOTH_SCAN","android.permission.BLUETOOTH_CONNECT"}:new String[]{"android.permission.ACCESS_FINE_LOCATION"};
  for(String p:perms)if(checkSelfPermission(p)!=PackageManager.PERMISSION_GRANTED){requestPermissions(perms,3);return;}
  BluetoothManager manager=getSystemService(BluetoothManager.class);
  BluetoothAdapter a=manager==null?null:manager.getAdapter();
  if(a==null||!a.isEnabled()){update("Turn Bluetooth on, then tap Connect");return;}
  if(pairedMode){paired(a);return;}
  if(scanner!=null)return;
  scanner=a.getBluetoothLeScanner();if(scanner==null){update("BLE unavailable");return;}
  found.clear();names=new ArrayAdapter<>(this,android.R.layout.simple_list_item_1);
  list=new AlertDialog.Builder(this).setTitle("Select your P12 • scanning").setAdapter(names,(dialog,n)->open(found.get(n))).setNegativeButton("Cancel",null).create();
  list.setOnDismissListener(d->endScan());list.show();
  try{scanner.startScan(cb);h.postDelayed(timeoutScan,12000);}
  catch(RuntimeException e){list.dismiss();update("Scan unavailable. Check Bluetooth permissions.");}
 }
 Runnable timeoutScan=()->{endScan();if(list!=null)list.setTitle(found.size()==0?"No devices • close Print Master and retry":"Select your P12");};
 void endScan(){h.removeCallbacks(timeoutScan);if(scanner!=null){try{scanner.stopScan(cb);}catch(RuntimeException ignored){}scanner=null;}}
 public void onRequestPermissionsResult(int n,String[] p,int[] r){
  if(r.length==0)return;
  for(int i:r)if(i!=0){update("Bluetooth permission required to scan");return;}scan();
 }
 ScanCallback cb=new ScanCallback(){
  public void onScanFailed(int e){update("Scan failed "+e);if(list!=null)list.dismiss();}
  public void onScanResult(int type,ScanResult r){
   BluetoothDevice d=r.getDevice();if(scanner==null||found.contains(d))return;
   String name=r.getScanRecord()==null?null:r.getScanRecord().getDeviceName();if(name==null)name=d.getName();
   if(!isP12(name))return;
   found.add(d);names.add((name==null?"Unnamed":name)+" • "+d.getAddress().substring(12)+"  "+r.getRssi()+" dBm");
  }
 };
 Runnable timeout=()->close("Bluetooth timeout. Check printer and reconnect.");
 void arm(){h.removeCallbacks(timeout);h.postDelayed(timeout,12000);}
 boolean probing=false;
 int queryIndex;
 final String[] probes={"1f1108","1f1111","1f1112"};
 void probeStatus(){
  if(busy||probing)return;
  if(link==null||tx==null){update("Status requires a BLE connection");return;}
  BluetoothGattCharacteristic rx=link.getService(tx.getService().getUuid()).getCharacteristic(UUID.fromString("0000ff03-0000-1000-8000-00805f9b34fb"));
  BluetoothGattDescriptor config=rx==null?null:rx.getDescriptor(UUID.fromString("00002902-0000-1000-8000-00805f9b34fb"));
  if(config==null||!link.setCharacteristicNotification(rx,true)){update("Status unavailable");return;}
  config.setValue(BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE);
  probing=true;queryIndex=0;update("Checking printer…");arm();
  if(!link.writeDescriptor(config))close("Status unavailable");
 }
 void nextProbe(){
  if(!probing||link==null)return;
  if(queryIndex>=probes.length){probing=false;h.removeCallbacks(timeout);update("Status check complete");return;}
  tx.setWriteType((tx.getProperties()&4)!=0?1:2);
  tx.setValue(P12Wire.hex(probes[queryIndex++]));arm();
  if(!link.writeCharacteristic(tx))close("Status unavailable");
 }
 void close(String reason){
  probing=false;feedReserveMs=0;
  h.removeCallbacks(timeout);h.removeCallbacks(pump);packets.clear();waiting=busy=false;tx=null;serialReady=false;
  BluetoothSocket old=serial;serial=null;if(old!=null)try{old.close();}catch(IOException ignored){}
  if(link!=null){try{link.close();}catch(SecurityException ignored){}link=null;}web.setKeepScreenOn(false);update(reason);
 }
 void open(BluetoothDevice d){
  endScan();
  if(link!=null||serial!=null||busy)return;
  update("Connecting…");
  try{
   link=d.connectGatt(this,false,gatt,BluetoothDevice.TRANSPORT_LE);
   if(link==null){update("Connection unavailable");return;}
   arm();
  }catch(RuntimeException e){close("Check Bluetooth permissions and reconnect");}
 }
 BluetoothGattCallback gatt=new BluetoothGattCallback(){
  public void onConnectionStateChange(BluetoothGatt g,int status,int s){h.post(()->{
   if(g!=link)return;
   if(status!=0||s==0)close("Disconnected • "+status);else if(s==2&&!g.discoverServices())close("Discovery failed");
  });}
  public void onServicesDiscovered(BluetoothGatt g,int status){h.post(()->{
   if(g!=link)return;h.removeCallbacks(timeout);
   for(BluetoothGattService s:g.getServices()){
    log+="\nService "+s.getUuid();
    for(BluetoothGattCharacteristic c:s.getCharacteristics()){
     log+="\n  "+c.getUuid()+" flags "+c.getProperties();
     if(s.getUuid().toString().equals("0000ff00-0000-1000-8000-00805f9b34fb")&&c.getUuid().toString().equals("0000ff02-0000-1000-8000-00805f9b34fb")&&(c.getProperties()&12)!=0)tx=c;
    }
   }
   if(status!=0||tx==null)close("Unknown profile • see Bluetooth log");else{
    getPreferences(MODE_PRIVATE).edit().putString("lastBLE",g.getDevice().getAddress()).apply();
    update("Connected • FF02 • print unverified");
   }
  });}
  public void onDescriptorWrite(BluetoothGatt g,BluetoothGattDescriptor desc,int status){h.post(()->{
   if(g!=link||!probing)return;
   if(status!=0){close("Status notifications unavailable");return;}
   nextProbe();
  });}
  public void onCharacteristicChanged(BluetoothGatt g,BluetoothGattCharacteristic c){
   byte[] data=c.getValue();
   if(data==null||data.length>256)return;
   JSONArray values=new JSONArray();
   for(byte b:data)values.put(b&255);
   h.post(()->{if(g==link)web.evaluateJavascript("deviceReport("+values+")",null);});
  }
  public void onCharacteristicWrite(BluetoothGatt g,BluetoothGattCharacteristic c,int status){h.post(()->{
   if(g!=link)return;
   if(probing){
    if(status!=0){close("Status query failed");return;}
    h.postDelayed(()->{if(g==link)nextProbe();},250);return;
   }
   if(!waiting)return;
   h.removeCallbacks(timeout);waiting=false;
   if(status!=0){close("Write failed "+status);return;}
   boolean fullChunk=packets.remove().length==20;
   if(fullChunk)feedReserveMs+=P12Wire.reserve(packetMs);
   h.postDelayed(pump,fullChunk?packetMs:120);
  });}
 };
 void send(String data,int ms){
  if(busy||probing||!connected()){update("Connect to a P12 first");return;}
  try{
   packetMs=P12Wire.pause(ms);
   JSONArray jobs=new JSONArray(data);if(jobs.length()<1||jobs.length()>50)throw new Exception();
   for(int j=0;j<jobs.length();j++){
    P12Wire.append(packets,android.util.Base64.decode(jobs.getString(j),0));
   }
  }catch(Exception e){packets.clear();update("Invalid print job");return;}
  feedReserveMs=0;busy=true;web.setKeepScreenOn(true);update("Sending • "+jobsCount()+" label(s)");if(serialReady)sendSerial();else pump.run();
 }
 int jobsCount(){int i=0;for(byte[] b:packets)if(b.length==0)i++;return i;}
 Runnable pump=()->{
  if(!busy||waiting)return;
  if(packets.isEmpty()){busy=false;web.setKeepScreenOn(false);update("Sent • check printed tape");return;}
  if(packets.peek().length==0){packets.remove();update("Sent to Bluetooth • "+jobsCount()+" remaining");h.postDelayed(this.pump,2600+feedReserveMs);feedReserveMs=0;return;}
  tx.setWriteType((tx.getProperties()&4)!=0?1:2);tx.setValue(packets.peek());waiting=true;arm();
  try{if(!link.writeCharacteristic(tx))close("Bluetooth write rejected");}
  catch(RuntimeException e){close("Bluetooth interrupted. Inspect tape before retrying.");}
 };
 public void onBackPressed(){web.evaluateJavascript("back()",r->{if(!"true".equals(r))moveTaskToBack(true);});}
 protected void onDestroy(){endScan();close("Closed");web.destroy();super.onDestroy();}
}
