package com.growthday.views

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import coil.compose.AsyncImage
import com.growthday.services.AmplifyImageService
import kotlinx.coroutines.launch


@Composable
fun CoverViewer(
    url: String?,
    isS3Path: Boolean,
    size: Dp,
    isFullSize: Boolean,
    hasRadius: Boolean
) {
    val context = LocalContext.current
    val coroutineScope = rememberCoroutineScope()
    val imageService = remember { AmplifyImageService(context) }

    if (isS3Path) {
        var imageUrl by remember { mutableStateOf<String?>(null) }
        LaunchedEffect(Unit) {
            coroutineScope.launch {
                imageUrl = imageService.download(url.orEmpty())
            }
        }
        ImageComponent(imageUrl, size, isFullSize, hasRadius)
    } else {
        ImageComponent(url, size, isFullSize, hasRadius)
    }
}

@Composable
private fun ImageComponent(
    imageUrl: String?,
    size: Dp,
    isFullSize: Boolean,
    hasRadius: Boolean
) {
    var isLoading by remember { mutableStateOf(true) }
    Box {
        AsyncImage(
            model = imageUrl,
            contentDescription = null,
            modifier = Modifier
                .then(
                    if (isFullSize) {
                        Modifier.fillMaxWidth()
                    } else {
                        Modifier
                    }
                )
                .then(
                    if (hasRadius) {
                        Modifier.clip(RoundedCornerShape(8.dp))
                    } else {
                        Modifier
                    }
                )
                .size(size),
            contentScale = ContentScale.Crop,
            onLoading = {
                isLoading = true
            },
            onSuccess = {
                isLoading = false
            },
            onError = {
                isLoading = false
            }
        )
        if (isLoading) {
            CircularProgressIndicator(
                modifier = Modifier.align(Alignment.Center)
            )
        }
    }
}
