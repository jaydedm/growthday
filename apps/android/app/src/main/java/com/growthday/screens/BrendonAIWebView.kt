package com.growthday.screens

import android.Manifest
import android.annotation.SuppressLint
import android.content.pm.PackageManager
import android.view.ViewGroup
import android.webkit.PermissionRequest
import android.webkit.WebChromeClient
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.imePadding
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.content.ContextCompat
import com.growthday.services.api.requests.getToken

@SuppressLint("SetJavaScriptEnabled")
@Composable
fun BrendonAIWebView() {
    var isLoading by remember { mutableStateOf(true) }
    var token by remember { mutableStateOf<String?>(null) }
    val embedUrl = "https://www.delphi.ai/embeddable/config/748d68ab-2f87-45fe-af40-d1dbeb5bf269"
    val userAgent =
        "Mozilla/5.0 (Linux; Android 10; Mobile; rv:89.0) Gecko/89.0 Firefox/89.0 Chrome/89.0 GrowthDay"
    val context = LocalContext.current
    var currentPermissionRequest by remember { mutableStateOf<PermissionRequest?>(null) }

    val requestPermissionLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { isGranted: Boolean ->
        currentPermissionRequest?.let {
            if (isGranted) {
                it.grant(arrayOf(PermissionRequest.RESOURCE_AUDIO_CAPTURE))
            } else {
                it.deny()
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
                                request?.let {
                                    currentPermissionRequest = it
                                    for (permission in it.resources) {
                                        if (permission == PermissionRequest.RESOURCE_AUDIO_CAPTURE) {
                                            if (ContextCompat.checkSelfPermission(context, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                                                requestPermissionLauncher.launch(Manifest.permission.RECORD_AUDIO)
                                            } else {
                                                it.grant(arrayOf(permission))
                                            }
                                        } else {
                                            it.grant(it.resources)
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
                                                console.log("Iframe found, sending token...");
                                                delphiFrame.contentWindow.postMessage({
                                                    type: 'sso_login',
                                                    token: '$token'
                                                }, '*');
                                            } else {
                                                console.error("Iframe not ready for SSO.");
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

            if (isLoading) {
                CircularProgressIndicator(
                    Modifier.align(Alignment.Center),
                )
            }
        }
    }
}
