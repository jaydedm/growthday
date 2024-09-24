package com.growthday.views

import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.dp
import com.growthday.R

@Composable
fun CoverComponent(url: String?) {
    if (!url.isNullOrEmpty()) {
        CoverViewer(url = url)
    } else {
        Image(
            modifier = Modifier
                .fillMaxWidth()
                .size(200.dp),
            contentScale = ContentScale.Crop,
            painter = painterResource(id = R.drawable.cover_placeholder),
            contentDescription = "cover image"
        )
    }
}
