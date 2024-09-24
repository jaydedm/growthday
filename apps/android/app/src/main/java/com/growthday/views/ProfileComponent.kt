package com.growthday.views

import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.dp
import com.growthday.R
import com.growthday.models.ImageInput

@Composable
fun ProfileImageComponent(profilePath: String?, dimension: Int? = null) {
    val size = dimension ?: 100
    val imageSize = size.dp
    if (!profilePath.isNullOrEmpty()) {
        ImageViewer(
            imageInput = ImageInput(
                height = size,
                width = size,
                url = profilePath
            ),
            height = imageSize,
            width = imageSize,
            enableFullScreen = false,
            cornerRadius = 100.dp,
            withBorder = Color.White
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
