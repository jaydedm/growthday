package com.growthday.views

import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.growthday.R

@Composable
fun CoverComponent(
    url: String?,
    isS3Path: Boolean,
    size: Dp = 200.dp,
    isFullSize: Boolean = true,
    hasRadius: Boolean = false,
) {
    if (!url.isNullOrEmpty()) {
        CoverViewer(
            url = url,
            isS3Path = isS3Path,
            size = size,
            isFullSize = isFullSize,
            hasRadius = hasRadius
        )
    } else {
        Image(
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
            painter = painterResource(id = R.drawable.cover_placeholder),
            contentDescription = "cover image",
        )
    }
}
