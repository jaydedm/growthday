package com.growthday.views.player

import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.ui.graphics.Color
import com.growthday.models.mediaPlayer.rememberPlayerViewModel
import com.growthday.styles.TextVariant
import com.growthday.styles.typography

@Composable
fun MediaItemTitle(
    textVariant: TextVariant = TextVariant.Heading3,
    color: Color = Color.Unspecified
) {
    val playerModel = rememberPlayerViewModel()
    val currentMediaItem by playerModel.currentMediaItem.observeAsState(null)
    val title = currentMediaItem?.mediaMetadata?.title?.toString()
    title?.let {
        Text(
            text = title,
            style = typography(textVariant),
            color = color
        )
    }
}
