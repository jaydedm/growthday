package com.growthday.growthday.views.player

import androidx.compose.animation.core.animateIntAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.PrimaryTabRow
import androidx.compose.material3.Tab
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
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
import com.growthday.growthday.views.MediaNote
import com.growthday.growthday.views.ShimmerLoadingIndicator
import keyboardAsState

@Composable
fun PlayerDetailsView() {
    val playerModel = LocalMediaPlayerViewModel.current
    val currentMediaItem by playerModel.currentMediaItem.observeAsState(null)
    val scrollableState = rememberScrollState()
    val descriptionExpanded = remember { mutableStateOf(false) }
    val descriptionViewMaxHeightPx = with(LocalDensity.current) { 140.dp.roundToPx() }
    val keyboard by keyboardAsState()


    currentMediaItem?.apply {
        Column(Modifier.padding(horizontal = 10.dp)) {
            if(keyboard == Keyboard.Closed) {
                Row(Modifier.fillMaxWidth()) {
                    Title()
                }
                Spacer(Modifier.padding(6.dp))
                Row(
                    Modifier
                        .heightIn(max = descriptionViewMaxHeightPx.dp)
                        .verticalScroll(scrollableState)
                ) {
                    Text(
                        text = currentMediaItem?.mediaMetadata?.description.toString(),
                        style = typography(TextVariant.BodySmall),
                        overflow = TextOverflow.Ellipsis,
                        maxLines = animateIntAsState(
                            targetValue = if (descriptionExpanded.value) 3000 else 1,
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
                        text = if (descriptionExpanded.value) "View Less" else "View More",
                        color = MaterialTheme.colorScheme.primary,
                        style = typography(TextVariant.BodySmall),
                        textAlign = TextAlign.Right,
                        modifier = Modifier
                            .clickable {
                                descriptionExpanded.value = !descriptionExpanded.value
                            }
                    )
                }
                Spacer(Modifier.padding(2.dp))
            }
                ContentDetails(descriptionExpanded)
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
        Text(
            text = title,
            style = textStyle
        )
    }
}

@Composable
private fun ContentDetails(descriptionExpandedState: MutableState<Boolean>) {
    val descriptionExpanded by descriptionExpandedState
    val currentDetailsPanelState = remember { mutableIntStateOf(0) }
    val currentPanel by currentDetailsPanelState

    HorizontalDivider()
    ContentDetailsNavigator(currentDetailsPanelState = currentDetailsPanelState)
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .fillMaxHeight(),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        if (!descriptionExpanded) {
            when (currentPanel) {
                PlayerDetailPanels.Outline.value -> OutlineDetailsPanel()
                PlayerDetailPanels.Comments.value -> CommentsDetailsPanel()
                PlayerDetailPanels.Notes.value -> NotesDetailsPanel()
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun ContentDetailsNavigator(currentDetailsPanelState: MutableState<Int>) {
    val selectedTab by currentDetailsPanelState
    val options = listOf(
        PlayerDetailPanels.Outline.name,
        PlayerDetailPanels.Comments.name,
        PlayerDetailPanels.Notes.name
    )
    PrimaryTabRow(selectedTabIndex = selectedTab) {
        options.forEachIndexed { index, title ->
            Tab(
                text = { Text(title) },
                selected = selectedTab == index,
                unselectedContentColor = MaterialTheme.colorScheme.onSurface,
                onClick = { currentDetailsPanelState.value = index }
            )
        }
    }
}


@Composable
private fun OutlineDetailsPanel() {
    Row(
        Modifier
            .fillMaxWidth()
            .fillMaxHeight(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.Center
    ) {
        Text(
            modifier = Modifier.padding(8.dp),
            text = "Outline"
        )
    }
}

@Composable
private fun CommentsDetailsPanel() {
    Row(
        Modifier
            .fillMaxWidth()
            .fillMaxHeight(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.Center
    ) {
        Text(
            modifier = Modifier.padding(8.dp),
            text = "Comments"
        )
    }
}

@Composable
private fun NotesDetailsPanel() {
    val playerModel = LocalMediaPlayerViewModel.current

    val currentMediaItem by playerModel.currentMediaItem.observeAsState(null)

    Row(
        Modifier
            .fillMaxWidth()
            .fillMaxHeight(),
        verticalAlignment = Alignment.Top,
        horizontalArrangement = Arrangement.Start

    ) {
        if(currentMediaItem?.mediaId != null) {
            currentMediaItem?.getCustomMetadata()?.let { meta ->
                MediaNote(
                    entityId = currentMediaItem!!.mediaId,
                    entityType = meta.entityType
                )
            }
        }
    }
}

private enum class PlayerDetailPanels(val value: Int) {
    Outline(0),
    Comments(1),
    Notes(2)
}
