package game.arcane.kingdom;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import android.view.*;
import androidx.webkit.WebViewAssetLoader;
import java.io.ByteArrayInputStream;

public final class MainActivity extends Activity {
 private WebView game;
 private static final String ENTRY="https://appassets.androidplatform.net/assets/index.html";
 @Override protected void onCreate(Bundle state){
  super.onCreate(state);
  game=new WebView(this);
  game.setBackgroundColor(0xff090a20);
  setContentView(game);
  game.setOnApplyWindowInsetsListener((v,i)->{
   if(android.os.Build.VERSION.SDK_INT>=30){
    android.graphics.Insets bars=i.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout());
    ViewGroup.MarginLayoutParams lp=(ViewGroup.MarginLayoutParams)v.getLayoutParams();
    lp.setMargins(bars.left,bars.top,bars.right,bars.bottom);
    v.setLayoutParams(lp);
   }
   return i;
  });
  if(android.os.Build.VERSION.SDK_INT>=30)getWindow().setDecorFitsSystemWindows(false);
  WebSettings s=game.getSettings();
  s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);
  s.setAllowFileAccess(false);s.setAllowContentAccess(false);
  s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
  WebViewAssetLoader files=new WebViewAssetLoader.Builder().addPathHandler("/assets/",new WebViewAssetLoader.AssetsPathHandler(this)).build();
  game.setWebViewClient(new WebViewClient(){
   @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest req){
    if(req.isForMainFrame() && ENTRY.equals(v.getUrl()) &&
       "https://appassets.androidplatform.net/exit-game".equals(req.getUrl().toString())){
     finishAndRemoveTask();
     return true;
    }
    return !ENTRY.equals(req.getUrl().toString());
   }
   @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest req){
    WebResourceResponse r=files.shouldInterceptRequest(req.getUrl());
    return r!=null?r:new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(new byte[0]));
   }
  });
  game.loadUrl(ENTRY);
 }
 @Override public void onBackPressed(){game.evaluateJavascript("window.arcaneBack?.()",null);}
 @Override protected void onPause(){game.evaluateJavascript("window.arcanePause?.()",null);game.onPause();super.onPause();}
 @Override protected void onResume(){super.onResume();game.onResume();}
 @Override protected void onDestroy(){game.destroy();super.onDestroy();}
}
