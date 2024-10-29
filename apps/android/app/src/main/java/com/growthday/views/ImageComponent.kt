package com.growthday.views

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.unit.Dp
import coil.compose.AsyncImage

@Composable
fun ImageComponent(
    imageUrl: String?,
    size: Dp,
    isFullSize: Boolean,
    hasRadius: Boolean,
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
                        Modifier.clip(CircleShape)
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
