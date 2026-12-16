package com.fernfall.fourthbell;
import android.app.*;
import android.os.Bundle;
import android.media.*;
import android.webkit.*;
import android.view.*;
import java.io.*;
import java.util.*;

public final class MainActivity extends Activity {
 private WebView game;
 private AudioManager audio;
 private AudioFocusRequest request;
 private boolean active,started;
 private void notifyAudio(boolean enabled){
  if(game!=null)game.evaluateJavascript("window.dispatchEvent(new CustomEvent('bell-audio',{detail:"+enabled+"}))",null);
 }
 private void requestPlayback(){
  if(!active)return;
  started=audio.requestAudioFocus(request)==AudioManager.AUDIOFOCUS_REQUEST_GRANTED;
  notifyAudio(started);
 }
 @Override public boolean dispatchTouchEvent(MotionEvent e){
  if(e.getActionMasked()==MotionEvent.ACTION_DOWN&&!started)requestPlayback();
  return super.dispatchTouchEvent(e);
 }
 private static final String ROOT="https://appassets.androidplatform.net/";
 private void immerse(){
  getWindow().getDecorView().setSystemUiVisibility(5894);
 }
 @Override protected void onCreate(Bundle state){
  super.onCreate(state);
  getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
  immerse();
  audio=getSystemService(AudioManager.class);
  request=new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
   .setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_GAME).build())
   .setWillPauseWhenDucked(true)
   .setOnAudioFocusChangeListener(new AudioManager.OnAudioFocusChangeListener(){
    @Override public void onAudioFocusChange(int change){
    if(change==AudioManager.AUDIOFOCUS_LOSS)started=false;
    notifyAudio(active&&change==AudioManager.AUDIOFOCUS_GAIN);
    }
   }).build();
  game=new WebView(this);
  game.setBackgroundColor(0xff050e20);
  WebSettings settings=game.getSettings();
  settings.setJavaScriptEnabled(true);
  settings.setDomStorageEnabled(true);
  settings.setAllowFileAccess(false);
  settings.setAllowContentAccess(false);
  settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
  settings.setMediaPlaybackRequiresUserGesture(true);
  game.setWebViewClient(new WebViewClient(){
   @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest req){
    if(req.isForMainFrame()&&req.hasGesture()&&"fourthbell://exit".equals(req.getUrl().toString()))finish();
    return true;
   }
   @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest req){
    String url=req.getUrl().toString();
    if(url.startsWith(ROOT)){
     String file=url.substring(ROOT.length());
     if(file.matches("[a-zA-Z0-9_-]+[.](html|js|png|webp)")){
      String mime=file.endsWith(".png")?"image/png":file.endsWith(".webp")?"image/webp":file.endsWith(".js")?"application/javascript":"text/html";
      try{return new WebResourceResponse(mime,mime.startsWith("image")?null:"utf-8",getAssets().open(file));}
      catch(IOException ignored){}
     }
    }
    return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
   }
  });
  game.setWebChromeClient(new WebChromeClient());
  setContentView(game);
  game.loadUrl(ROOT+"index.html");
 }
 @Override public void onWindowFocusChanged(boolean active){super.onWindowFocusChanged(active);if(active)immerse();}
 @Override public void onBackPressed(){
  game.evaluateJavascript("window.dispatchEvent(new Event('bell-back'))",null);
 }
 @Override protected void onPause(){
  active=false;if(started)audio.abandonAudioFocusRequest(request);notifyAudio(false);
  game.evaluateJavascript("window.dispatchEvent(new Event('blur'))",null);game.onPause();super.onPause();
 }
 @Override protected void onResume(){super.onResume();active=true;game.onResume();if(started)requestPlayback();else notifyAudio(true);immerse();}
 @Override protected void onDestroy(){game.destroy();game=null;super.onDestroy();}
}
