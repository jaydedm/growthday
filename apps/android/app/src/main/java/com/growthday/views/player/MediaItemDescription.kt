package com.growthday.views.player

import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.livedata.observeAsState
import com.growthday.models.mediaPlayer.rememberPlayerViewModel
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import dev.jeziellago.compose.markdowntext.MarkdownText

@Composable
fun MediaItemDescription(expanded: Boolean) {
    val playerModel = rememberPlayerViewModel()
    val currentMediaItem by playerModel.currentMediaItem.observeAsState(null)

    currentMediaItem?.mediaMetadata?.description?.let {
        if (it.isNotEmpty()) {
            MarkdownText(
                markdown = it.toString(),
                style = typography(TextVariant.BodySmall),
                maxLines = if (expanded) 3000 else 1,
            )
        }
    }
}
