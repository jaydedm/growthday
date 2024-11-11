package com.growthday.views.player

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.growthday.models.ViewerCountViewModel
import com.growthday.models.mediaPlayer.rememberPlayerViewModel
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.Formatters.formatViewerCount

@Composable
fun PlayerViewerCount(
    viewModel: ViewerCountViewModel = viewModel(),
) {
    val playerModel = rememberPlayerViewModel()
    val currentMediaItem by playerModel.currentMediaItem.observeAsState(null)
    val viewerCount by viewModel.viewerCount.collectAsState()
    val currentEntityId = currentMediaItem?.mediaId

    LaunchedEffect(currentEntityId) {
        currentEntityId?.let { parentId ->
            viewModel.loadViewerCount(parentId)
            viewModel.subscribe(parentId)
        }
    }

    currentEntityId?.let {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier
                .background(
                    color = Color.Black.copy(alpha = 0.4f),
                    shape = RoundedCornerShape(4.dp)
                )
                .padding(2.dp)
        ) {
            Icon(
                imageVector = Icons.Outlined.Person,
                contentDescription = null,
                tint = Color.White,
                modifier = Modifier.size(16.dp)
            )

            Text(
                text = formatViewerCount(viewerCount),
                color = rememberButtonTint(),
                style = typography(TextVariant.Caption),
            )
        }
    }
}
