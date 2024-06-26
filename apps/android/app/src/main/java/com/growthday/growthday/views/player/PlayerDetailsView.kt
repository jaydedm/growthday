package com.growthday.growthday.views.player

import androidx.compose.animation.core.animateIntAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.growthday.growthday.LocalMediaPlayerViewModel
import com.growthday.growthday.extensions.getCustomMetadata
import com.growthday.growthday.styles.TextVariant
import com.growthday.growthday.styles.typography
import com.growthday.growthday.views.MediaActionsTabView
import com.growthday.growthday.views.MediaNote
import com.growthday.growthday.views.ShimmerLoadingIndicator
import keyboardAsState

@Composable
fun PlayerDetailsView() {
    val playerModel = LocalMediaPlayerViewModel.current
    val currentMediaItem by playerModel.currentMediaItem.observeAsState(null)
    val descriptionExpanded = remember { mutableStateOf(false) }
    val keyboard by keyboardAsState()

    currentMediaItem?.apply {
        Column(Modifier.padding(horizontal = 10.dp)) {
            if(keyboard == Keyboard.Closed) {
                val description = mediaMetadata.description
                Title()
                Spacer(Modifier.padding(2.dp))
                description?.let {
                    if (it.isNotEmpty()) {
                        Description(
                            description = description.toString(),
                            expanded = descriptionExpanded
                        )
                    }
                }
            }
            Spacer(Modifier.padding(2.dp))
            HorizontalDivider()
            MediaActionsTabView()
        }
    } ?: ShimmerLoadingIndicator()
}

@Composable
fun Title() {
    val playerModel = LocalMediaPlayerViewModel.current
    val mode by MediaPlayerUIState.mode.observeAsState()
    val currentMediaItem by playerModel.currentMediaItem.observeAsState(null)
    val title = currentMediaItem?.mediaMetadata?.title?.toString()
    val isMinimized = (mode == PlayerMode.PortraitMini) or (mode == PlayerMode.LandscapeMini)
    val textStyle =
        if (isMinimized)
            typography(TextVariant.Heading5)
        else
            typography(TextVariant.Heading3)

    title?.let {
        Row(modifier = Modifier.fillMaxWidth()) {
            Text(
                text = title,
                style = textStyle
            )
        }
    }
}

@Composable
private fun Description(description: String, expanded: MutableState<Boolean>) {
    val descriptionViewMaxHeightPx = with(LocalDensity.current) { 140.dp.roundToPx() }
    val scrollableState = rememberScrollState()
    Spacer(Modifier.padding(6.dp))
    Row(
        Modifier
            .heightIn(max = descriptionViewMaxHeightPx.dp)
            .verticalScroll(scrollableState)
    ) {
        Text(
            text = description,
            style = typography(TextVariant.BodySmall),
            overflow = TextOverflow.Ellipsis,
            maxLines = animateIntAsState(
                targetValue = if (expanded.value) 3000 else 1,
                animationSpec = tween(
                    durationMillis = 175,
                    delayMillis = 0
                )
            ).value,
        )
    }
    Spacer(Modifier.padding(2.dp))
    Row {
        Text(
            text = if (expanded.value) "View Less" else "View More",
            color = MaterialTheme.colorScheme.primary,
            style = typography(TextVariant.BodySmall),
            textAlign = TextAlign.Right,
            modifier = Modifier
                .clickable {
                    expanded.value = !expanded.value
                }
        )
    }
}
