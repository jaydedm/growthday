package com.growthday.growthday.views

import android.content.Context
import android.content.Intent
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Share
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext

@Composable
fun ShareButton(
    url: String,
    title: String? = null,
    image: String? = null,
    onClick: (() -> Unit)? = null
) {
    val context = LocalContext.current
    IconButton(onClick = {
        shareContent(context, url, title, image);
        if(onClick != null){
            onClick()
        }
    }) {
        Icon(
            imageVector = Icons.Outlined.Share,
            contentDescription = "Share content",
            tint = MaterialTheme.colorScheme.background,
            modifier = Modifier.fillMaxWidth()
        )
    }
}

private fun shareContent(
    context: Context,
    shareUrl: String,
    shareTitle: String?,
    shareImage: String?
) {
    val sendIntent: Intent = Intent().apply {
        action = Intent.ACTION_SEND
        type = "text/plain"

        putExtra(Intent.EXTRA_TEXT, shareUrl)
        putExtra("EXTRA_URL", shareUrl)
        shareTitle?.let {
            putExtra(Intent.EXTRA_TITLE, it)
        }
        shareImage?.let {
            putExtra(Intent.EXTRA_STREAM, it)
        }
    }
    val shareIntent = Intent.createChooser(sendIntent, null)
    context.startActivity(shareIntent)
}
