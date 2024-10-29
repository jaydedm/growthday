package com.growthday.views

import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.dp
import com.growthday.R

@Composable
fun ProfileImageComponent(url: String?, dimension: Int? = null) {
    val size = dimension ?: 100
    val imageSize = size.dp
    if (!url.isNullOrEmpty()) {
        ImageComponent(
            imageUrl = url,
            isFullSize = false,
            hasRadius = true,
            size = imageSize
        )
    } else {
        Image(
            painter = painterResource(id = R.drawable.avatar_placeholder),
            contentDescription = "avatar placeholder",
            modifier = Modifier.size(imageSize),
            contentScale = ContentScale.Crop
        )
    }
}
