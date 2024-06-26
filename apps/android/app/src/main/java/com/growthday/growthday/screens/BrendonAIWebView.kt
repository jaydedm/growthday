package com.growthday.growthday.screens

import android.Manifest
import android.annotation.SuppressLint
import android.content.pm.PackageManager
import android.os.Build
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
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.content.ContextCompat

@SuppressLint("SetJavaScriptEnabled")
@Composable
fun BrendonAIWebView() {
    var isLoading by remember { mutableStateOf(true) }
    val url = "https://www.delphi.ai/web_embed/748d68ab-2f87-45fe-af40-d1dbeb5bf269"
    val userAgent = "Mozilla/5.0 (Linux; Android 10; Mobile; rv:89.0) Gecko/89.0 Firefox/89.0 Chrome/89.0"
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

    Box(
        Modifier
            .fillMaxSize()
            .imePadding()
            .background(color = MaterialTheme.colorScheme.background),
    ) {
        AndroidView(
            modifier = Modifier.fillMaxSize(),
            factory = { ctx ->
                WebView(ctx).apply {

                    webViewClient = object : WebViewClient() {
                        override fun onPageFinished(view: WebView?, url: String?) {
                            super.onPageFinished(view, url)
                            isLoading = false
                        }
                    }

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
                        allowFileAccess = true
                        loadsImagesAutomatically = true
                        userAgentString = userAgent
                        mediaPlaybackRequiresUserGesture = false
                    }

                    layoutParams = ViewGroup.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT,
                        ViewGroup.LayoutParams.MATCH_PARENT
                    )
                    loadUrl(url)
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
