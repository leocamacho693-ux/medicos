package com.medicoaldia.doctor;

import android.Manifest;
import android.content.Context;
import android.content.DialogInterface;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.DownloadListener;
import android.webkit.JavascriptInterface;
import android.webkit.CookieManager;
import android.webkit.URLUtil;
import android.app.DownloadManager;
import android.media.MediaScannerConnection;
import android.net.ConnectivityManager;
import android.net.NetworkInfo;
import android.os.Environment;
import androidx.core.content.FileProvider;
import java.io.File;
import java.io.FileOutputStream;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout;

public class MainActivity extends AppCompatActivity {

    private static final int FILE_CHOOSER_REQUEST_CODE = 1001;
    private static final int PERMISSIONS_REQUEST_CODE = 2001;
    private static final String PREFS_NAME = "MedicoAlDiaDoctorPrefs";
    private static final String PREF_SERVER_URL = "server_url";

    // Modo Autónomo Local (Funciona 100% desconectado en el teléfono como un juego)
    private static final String DEFAULT_LOCAL_URL = "file:///android_asset/web/index.html";
    private static final String DEFAULT_LAN_URL = "file:///android_asset/web/index.html";
    private static final String DEFAULT_EMU_URL = "file:///android_asset/web/index.html";

    private WebView webView;
    private SwipeRefreshLayout swipeRefreshLayout;
    private LinearLayout errorLayout;
    private TextView errorText;
    private Button btnRetry;
    private Button btnConfigServer;
    private boolean hasLoadedContent = false;

    private ValueCallback<Uri[]> filePathCallback;
    private SharedPreferences prefs;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);

        webView = findViewById(R.id.webView);
        swipeRefreshLayout = findViewById(R.id.swipeRefreshLayout);
        errorLayout = findViewById(R.id.errorLayout);
        errorText = findViewById(R.id.errorText);
        btnRetry = findViewById(R.id.btnRetry);
        btnConfigServer = findViewById(R.id.btnConfigServer);

        setupWebView();
        setupListeners();
        requestRuntimePermissions();

        loadDoctorPortal();
    }

    private String getServerUrl() {
        String saved = prefs.getString(PREF_SERVER_URL, null);
        if (saved != null && !saved.trim().isEmpty()) {
            // Si la URL guardada es un túnel temporal previo de Cloudflare, restablecer al motor local incorporado
            if (saved.contains("trycloudflare.com")) {
                saveServerUrl(DEFAULT_LOCAL_URL);
                return DEFAULT_LOCAL_URL;
            }
            return saved.trim();
        }
        return DEFAULT_LOCAL_URL;
    }

    private void saveServerUrl(String url) {
        prefs.edit().putString(PREF_SERVER_URL, url).apply();
    }

    private boolean isNetworkAvailable() {
        ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
        if (cm == null) return false;
        NetworkInfo netInfo = cm.getActiveNetworkInfo();
        return netInfo != null && netInfo.isConnected();
    }

    private void setupWebView() {
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setMediaPlaybackRequiresUserGesture(false);

        // Modo sin conexión inteligente: si no hay internet, carga de la caché local para permanecer abierta
        if (!isNetworkAvailable()) {
            settings.setCacheMode(WebSettings.LOAD_CACHE_ELSE_NETWORK);
        } else {
            settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        }

        // Monitoreo de conectividad en tiempo real para no desconectar la pantalla
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
            if (cm != null) {
                cm.registerDefaultNetworkCallback(new ConnectivityManager.NetworkCallback() {
                    @Override
                    public void onAvailable(@NonNull android.net.Network network) {
                        runOnUiThread(new Runnable() {
                            @Override
                            public void run() {
                                if (webView != null) {
                                    webView.getSettings().setCacheMode(WebSettings.LOAD_DEFAULT);
                                }
                            }
                        });
                    }

                    @Override
                    public void onLost(@NonNull android.net.Network network) {
                        runOnUiThread(new Runnable() {
                            @Override
                            public void run() {
                                if (webView != null) {
                                    webView.getSettings().setCacheMode(WebSettings.LOAD_CACHE_ELSE_NETWORK);
                                }
                                Toast.makeText(MainActivity.this, "Sin internet: la app continúa abierta en su teléfono.", Toast.LENGTH_SHORT).show();
                            }
                        });
                    }
                });
            }
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            settings.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
        }

        // Custom User Agent identifying this as the Doctor Mobile APK
        String customUA = settings.getUserAgentString() + " MedicoAlDiaDoctorApp/1.0.0 (Android Native)";
        settings.setUserAgentString(customUA);

        // Puente nativo JavaScript para descargas y apertura instantánea de PDFs
        webView.addJavascriptInterface(new WebAppInterface(), "AndroidApp");

        // Escuchador de descargas nativo
        webView.setDownloadListener(new DownloadListener() {
            @Override
            public void onDownloadStart(String url, String userAgent, String contentDisposition, String mimeType, long contentLength) {
                if (url.startsWith("blob:") || url.startsWith("data:")) {
                    return;
                }
                try {
                    DownloadManager.Request request = new DownloadManager.Request(Uri.parse(url));
                    request.setMimeType(mimeType);
                    String cookies = CookieManager.getInstance().getCookie(url);
                    request.addRequestHeader("cookie", cookies);
                    request.addRequestHeader("User-Agent", userAgent);
                    request.setDescription("Descargando documento médico de Médico al Día...");
                    String fileName = URLUtil.guessFileName(url, contentDisposition, mimeType);
                    request.setTitle(fileName);
                    request.allowScanningByMediaScanner();
                    request.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
                    request.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, fileName);
                    DownloadManager dm = (DownloadManager) getSystemService(DOWNLOAD_SERVICE);
                    dm.enqueue(request);
                    Toast.makeText(MainActivity.this, "Descargando " + fileName + " a tu carpeta de Descargas", Toast.LENGTH_SHORT).show();
                } catch (Exception e) {
                    try {
                        Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                        startActivity(intent);
                    } catch (Exception ignored) {}
                }
            }
        });

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String url = uri.toString();

                // Direct WhatsApp handling (e.g. wa.me link for patients)
                if (url.startsWith("https://wa.me/") || url.startsWith("whatsapp://")) {
                    try {
                        Intent intent = new Intent(Intent.ACTION_VIEW, uri);
                        startActivity(intent);
                        return true;
                    } catch (Exception e) {
                        Toast.makeText(MainActivity.this, "WhatsApp no está instalado en este dispositivo", Toast.LENGTH_SHORT).show();
                    }
                }

                // Phone dialer
                if (url.startsWith("tel:")) {
                    Intent intent = new Intent(Intent.ACTION_DIAL, uri);
                    startActivity(intent);
                    return true;
                }

                // Email
                if (url.startsWith("mailto:")) {
                    Intent intent = new Intent(Intent.ACTION_SENDTO, uri);
                    startActivity(intent);
                    return true;
                }

                return false;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                hasLoadedContent = true;
                swipeRefreshLayout.setRefreshing(false);
                errorLayout.setVisibility(View.GONE);
                webView.setVisibility(View.VISIBLE);
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                super.onReceivedError(view, request, error);
                if (request.isForMainFrame()) {
                    swipeRefreshLayout.setRefreshing(false);
                    // Si falla cualquier servidor remoto, activar inmediatamente la app local autónoma incorporada
                    String currentUrl = view.getUrl();
                    if (currentUrl != null && !currentUrl.startsWith("file:///android_asset/")) {
                        saveServerUrl(DEFAULT_LOCAL_URL);
                        Toast.makeText(MainActivity.this, "Activando Médico al Día en Modo Local Autónomo...", Toast.LENGTH_SHORT).show();
                        view.loadUrl(DEFAULT_LOCAL_URL);
                    } else if (hasLoadedContent) {
                        errorLayout.setVisibility(View.GONE);
                        webView.setVisibility(View.VISIBLE);
                        Toast.makeText(MainActivity.this, "Sin conexión: la aplicación permanece abierta en su teléfono.", Toast.LENGTH_SHORT).show();
                    } else {
                        view.loadUrl(DEFAULT_LOCAL_URL);
                    }
                }
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            // Permission request for Mic ("Dr. Al Día" Voice Assistant) & Camera
            @Override
            public void onPermissionRequest(final PermissionRequest request) {
                MainActivity.this.runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        request.grant(request.getResources());
                    }
                });
            }

            // File chooser for Doctor Profile Image Compressor and Medical Documents
            @Override
            public boolean onShowFileChooser(WebView webView, ValueCallback<Uri[]> filePathCallback,
                                             FileChooserParams fileChooserParams) {
                if (MainActivity.this.filePathCallback != null) {
                    MainActivity.this.filePathCallback.onReceiveValue(null);
                }
                MainActivity.this.filePathCallback = filePathCallback;

                Intent intent = fileChooserParams.createIntent();
                try {
                    startActivityForResult(intent, FILE_CHOOSER_REQUEST_CODE);
                } catch (Exception e) {
                    MainActivity.this.filePathCallback = null;
                    return false;
                }
                return true;
            }
        });
    }

    private void setupListeners() {
        swipeRefreshLayout.setOnRefreshListener(new SwipeRefreshLayout.OnRefreshListener() {
            @Override
            public void onRefresh() {
                if (!isNetworkAvailable()) {
                    swipeRefreshLayout.setRefreshing(false);
                    Toast.makeText(MainActivity.this, "Sin conexión a internet: manteniendo los datos en pantalla.", Toast.LENGTH_SHORT).show();
                    return;
                }
                webView.reload();
            }
        });

        btnRetry.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                loadDoctorPortal();
            }
        });

        btnConfigServer.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                showServerConfigDialog();
            }
        });
    }

    private void loadDoctorPortal() {
        errorLayout.setVisibility(View.GONE);
        webView.setVisibility(View.VISIBLE);
        swipeRefreshLayout.setRefreshing(true);
        webView.loadUrl(getServerUrl());
    }

    private void showServerConfigDialog() {
        final EditText input = new EditText(this);
        input.setText(getServerUrl());
        input.setSingleLine(true);

        new AlertDialog.Builder(this)
                .setTitle("Configurar Servidor de la Clínica")
                .setMessage("Ingresa la dirección IP o URL del servidor de Médico al Día:")
                .setView(input)
                .setPositiveButton("Guardar y Conectar", new DialogInterface.OnClickListener() {
                    @Override
                    public void onClick(DialogInterface dialog, int which) {
                        String newUrl = input.getText().toString().trim();
                        if (!newUrl.isEmpty()) {
                            if (!newUrl.startsWith("http://") && !newUrl.startsWith("https://")) {
                                newUrl = "http://" + newUrl;
                            }
                            if (!newUrl.contains("/doctor-login") && !newUrl.contains("/dashboard")) {
                                if (newUrl.endsWith("/")) {
                                    newUrl += "doctor-login";
                                } else {
                                    newUrl += "/doctor-login";
                                }
                            }
                            saveServerUrl(newUrl);
                            loadDoctorPortal();
                        }
                    }
                })
                .setNeutralButton("Modo Autónomo Local", new DialogInterface.OnClickListener() {
                    @Override
                    public void onClick(DialogInterface dialog, int which) {
                        saveServerUrl(DEFAULT_LOCAL_URL);
                        loadDoctorPortal();
                        Toast.makeText(MainActivity.this, "Modo Autónomo Local Activado", Toast.LENGTH_SHORT).show();
                    }
                })
                .setNegativeButton("Cancelar", null)
                .show();
    }

    private void requestRuntimePermissions() {
        String[] permissions = new String[]{
                Manifest.permission.CAMERA,
                Manifest.permission.RECORD_AUDIO,
                Manifest.permission.MODIFY_AUDIO_SETTINGS
        };

        boolean needsPermission = false;
        for (String perm : permissions) {
            if (ContextCompat.checkSelfPermission(this, perm) != PackageManager.PERMISSION_GRANTED) {
                needsPermission = true;
                break;
            }
        }

        if (needsPermission) {
            ActivityCompat.requestPermissions(this, permissions, PERMISSIONS_REQUEST_CODE);
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, @Nullable Intent data) {
        super.onActivityResult(requestCode, resultCode, data);

        if (requestCode == FILE_CHOOSER_REQUEST_CODE) {
            if (filePathCallback == null) return;
            Uri[] results = null;
            if (resultCode == RESULT_OK && data != null) {
                String dataString = data.getDataString();
                if (dataString != null) {
                    results = new Uri[]{Uri.parse(dataString)};
                } else if (data.getClipData() != null) {
                    int count = data.getClipData().getItemCount();
                    results = new Uri[count];
                    for (int i = 0; i < count; i++) {
                        results[i] = data.getClipData().getItemAt(i).getUri();
                    }
                }
            }
            filePathCallback.onReceiveValue(results);
            filePathCallback = null;
        }
    }

    @Override
    public void onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    // Puente nativo JavaScript para guardar y abrir automáticamente documentos PDF en el teléfono
    public class WebAppInterface {
        @JavascriptInterface
        public void saveAndOpenPdf(final String base64Data, final String filename) {
            try {
                String cleanBase64 = base64Data;
                if (cleanBase64.contains(",")) {
                    cleanBase64 = cleanBase64.substring(cleanBase64.indexOf(",") + 1);
                }
                final byte[] pdfAsBytes = android.util.Base64.decode(cleanBase64, android.util.Base64.DEFAULT);

                File downloadsDir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                if (!downloadsDir.exists()) {
                    downloadsDir.mkdirs();
                }

                final File pdfFile = new File(downloadsDir, filename);
                FileOutputStream fos = new FileOutputStream(pdfFile, false);
                fos.write(pdfAsBytes);
                fos.flush();
                fos.close();

                MediaScannerConnection.scanFile(MainActivity.this, new String[]{pdfFile.getAbsolutePath()}, new String[]{"application/pdf"}, null);

                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        Toast.makeText(MainActivity.this, "¡PDF guardado en tu carpeta de Descargas!", Toast.LENGTH_LONG).show();

                        try {
                            Uri contentUri = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".provider", pdfFile);
                            Intent intent = new Intent(Intent.ACTION_VIEW);
                            intent.setDataAndType(contentUri, "application/pdf");
                            intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                            startActivity(intent);
                        } catch (Exception ex) {
                            try {
                                Intent share = new Intent(Intent.ACTION_SEND);
                                share.setType("application/pdf");
                                Uri contentUri = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".provider", pdfFile);
                                share.putExtra(Intent.EXTRA_STREAM, contentUri);
                                share.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                                startActivity(Intent.createChooser(share, "Abrir Documento Médico PDF"));
                            } catch (Exception ignored) {}
                        }
                    }
                });
            } catch (final Exception e) {
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        Toast.makeText(MainActivity.this, "Error al guardar PDF: " + e.getMessage(), Toast.LENGTH_SHORT).show();
                    }
                });
            }
        }
    }
}
