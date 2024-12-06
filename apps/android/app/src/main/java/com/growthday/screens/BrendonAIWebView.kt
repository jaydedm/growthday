package com.growthday.screens

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import android.net.Uri
import android.view.ViewGroup
import android.webkit.JavascriptInterface
import android.webkit.PermissionRequest
import android.webkit.WebChromeClient
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.browser.customtabs.CustomTabsIntent
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.imePadding
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.content.ContextCompat
import androidx.navigation.NavHostController
import com.growthday.navigation.LocalAuthNavController
import com.growthday.services.api.requests.getToken

@Composable
fun BrendonAIWebView() {
    var isLoading by remember { mutableStateOf(true) }
    var token by remember { mutableStateOf<String?>(null) }
    var isWebRTCSupported by remember { mutableStateOf<Boolean?>(null) }
    val embedUrl = "https://www.delphi.ai/embeddable/config/748d68ab-2f87-45fe-af40-d1dbeb5bf269"
    val userAgent =
        "Mozilla/5.0 (Linux; Android 10; Mobile; rv:89.0) Gecko/89.0 Firefox/89.0 Chrome/89.0 GrowthDay"
    val context = LocalContext.current
    var currentPermissionRequest by remember { mutableStateOf<PermissionRequest?>(null) }
    val authNavController = LocalAuthNavController.current

    val requestPermissionLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { isGranted: Boolean ->
        currentPermissionRequest?.let { request ->
            if (isGranted) {
                request.grant(arrayOf(PermissionRequest.RESOURCE_AUDIO_CAPTURE))
            } else {
                request.deny()
            }
            currentPermissionRequest = null
        }
    }

    LaunchedEffect(Unit) {
        token = getToken()
    }

    Box(
        Modifier
            .fillMaxSize()
            .imePadding()
            .background(color = MaterialTheme.colorScheme.background),
    ) {
        if (isWebRTCSupported == null) {
            CircularProgressIndicator(Modifier.align(Alignment.Center))
        } else if (isWebRTCSupported == true) {
            if (token == null) {
                CircularProgressIndicator(
                    Modifier.align(Alignment.Center),
                )
            } else {
                AndroidView(
                    modifier = Modifier.fillMaxSize(),
                    factory = { ctx ->
                        WebView(ctx).apply {
                            WebView.setWebContentsDebuggingEnabled(true)

                            webChromeClient = object : WebChromeClient() {
                                override fun onPermissionRequest(request: PermissionRequest?) {
                                    request?.let { permissionRequest ->
                                        currentPermissionRequest = permissionRequest
                                        for (permission in permissionRequest.resources) {
                                            when (permission) {
                                                PermissionRequest.RESOURCE_AUDIO_CAPTURE -> {
                                                    if (ContextCompat.checkSelfPermission(
                                                            context,
                                                            Manifest.permission.RECORD_AUDIO
                                                        ) != PackageManager.PERMISSION_GRANTED
                                                    ) {
                                                        requestPermissionLauncher.launch(Manifest.permission.RECORD_AUDIO)
                                                    } else {
                                                        permissionRequest.grant(arrayOf(permission))
                                                    }
                                                }
                                                else -> permissionRequest.grant(arrayOf(permission))
                                            }
                                        }
                                    }
                                }
                            }

                            settings.apply {
                                javaScriptEnabled = true
                                domStorageEnabled = true
                                mediaPlaybackRequiresUserGesture = false
                                allowFileAccess = true
                                loadsImagesAutomatically = true
                                userAgentString = userAgent
                            }

                            webViewClient = object : WebViewClient() {
                                override fun onPageFinished(view: WebView?, url: String?) {
                                    super.onPageFinished(view, url)
                                    isLoading = false

                                    evaluateJavascript(
                                        """
                                        (function() {
                                            document.addEventListener('DOMContentLoaded', function() {
                                                const delphiFrame = document.getElementById('delphi-frame');
                                                if (delphiFrame && delphiFrame.contentWindow) {
                                                    delphiFrame.contentWindow.postMessage({
                                                        type: 'sso_login',
                                                        token: '$token'
                                                    }, '*');
                                                }
                                            });
                                        })();
                                        """.trimIndent(),
                                        null
                                    )
                                }
                            }

                            layoutParams = ViewGroup.LayoutParams(
                                ViewGroup.LayoutParams.MATCH_PARENT,
                                ViewGroup.LayoutParams.MATCH_PARENT
                            )

                            loadUrl(embedUrl)
                        }
                    }
                )
            }

            if (isLoading) {
                CircularProgressIndicator(Modifier.align(Alignment.Center))
            }
        } else {
            openInCustomTabs(context, embedUrl, authNavController)
        }

        LaunchedEffect(Unit) {
            checkWebRTCSupport(context) { supported ->
                isWebRTCSupported = supported
                isLoading = false
            }
        }
    }
}

fun checkWebRTCSupport(context: Context, callback: (Boolean) -> Unit) {
    WebView(context).apply {
        settings.javaScriptEnabled = true

        addJavascriptInterface(object {
            @JavascriptInterface
            fun onResult(supported: Boolean) {
                callback(supported)
            }
        }, "WebRTCInterface")

        webChromeClient = WebChromeClient()

        loadData(
            """
            <html>
            <body>
                <script>
                    (function() {
                        try {
                            navigator.mediaDevices.getUserMedia({audio: true})
                                .then(() => WebRTCInterface.onResult(true))
                                .catch(() => WebRTCInterface.onResult(false));
                        } catch (e) {
                            WebRTCInterface.onResult(false);
                        }
                    })();
                </script>
            </body>
            </html>
            """.trimIndent(),
            "text/html",
            "utf-8"
        )
    }
}

fun openInCustomTabs(context: Context, url: String, authNavController: NavHostController) {
    val customTabsIntent = CustomTabsIntent.Builder().build()
    customTabsIntent.launchUrl(context, Uri.parse(url))

    authNavController.popBackStack()
}
