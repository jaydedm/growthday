package com.growthday.growthday.views.player

import SocialProofViewModel
import android.content.pm.ActivityInfo
import android.content.res.Configuration
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.KeyboardArrowDown
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.layoutId
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.dp
import androidx.core.view.WindowInsetsCompat
import androidx.lifecycle.viewmodel.compose.viewModel
import com.growthday.growthday.LocalMediaPlayerViewModel
import com.growthday.growthday.R
import com.growthday.growthday.getActivity
import com.growthday.growthday.extensions.getCustomMetadata
import com.growthday.growthday.extensions.toHourMinSecString
import com.growthday.growthday.services.analytics.AnalyticsService
import com.growthday.growthday.services.analytics.Click
import com.growthday.growthday.services.analytics.ElementType
import com.growthday.growthday.styles.TextVariant
import com.growthday.growthday.styles.typography
import com.growthday.growthday.views.ShareButton
import kotlinx.coroutines.launch

@Composable
fun PlayerControlsOverlay() {
    // TODO: Re-implement controls fade out after xMillis
    val currentMode by MediaPlayerUIState.mode.observeAsState(PlayerMode.PortraitFull)
    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier
            .background(color = Color.Black.copy(alpha = 0.5f))
            .aspectRatio(16F / 9F)
            .let { baseModifier ->
                var mod = baseModifier
                if (currentMode == PlayerMode.LandscapeFull) {
                    mod = mod.then(
                        Modifier.padding(
                            bottom = (WindowInsetsCompat.Type.navigationBars().dp + WindowInsetsCompat.Type.ime().dp)
                        )
                    )
                }
                mod
            }
    ) {
        Box(
            Modifier
                .fillMaxHeight()
        ) {
            Row(Modifier.align(Alignment.TopCenter)) {
                TopControls()
            }
            Row(Modifier.align(Alignment.Center)) {
                CenterControls()
            }
            Row(
                Modifier
                    .align(Alignment.BottomEnd),
                verticalAlignment = Alignment.CenterVertically
            ) {
                BottomControls()
            }
        }
    }
}

@Composable
fun MiniPlayerControls() {
    val playerModel = LocalMediaPlayerViewModel.current
    val isPlaying by playerModel.isPlaying.observeAsState(false)
    Box {
        Row(
            horizontalArrangement = Arrangement.SpaceEvenly,
            verticalAlignment = Alignment.CenterVertically
        ) {
            if (isPlaying) {
                PauseButton()
            } else {
                PlayButton()
            }
            CloseButton()
        }
    }
}

@Composable
private fun TopControls() {
    val playerModel = LocalMediaPlayerViewModel.current
    val orientation = LocalConfiguration.current.orientation
    val currentMode by MediaPlayerUIState.mode.observeAsState(PlayerMode.PortraitFull)
    val currentMediaItem by playerModel.currentMediaItem.observeAsState()
    val socialProofViewModel: SocialProofViewModel = viewModel()

    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween,
        modifier = Modifier.fillMaxWidth(),
    ) {
        IconButton(
            onClick = {
                updatePlayerMode(orientation, currentMode)
            }) {
            Icon(
                imageVector = Icons.Filled.KeyboardArrowDown,
                contentDescription = "Toggle Miniplayer",
                tint = MaterialTheme.colorScheme.background,
                modifier = Modifier.fillMaxWidth()
            )
        }
        Row {
            currentMediaItem?.let { mediaItem ->
                mediaItem.mediaId.let { mediaId ->
                    mediaItem.getCustomMetadata()?.shareUrl?.let { shareUrl ->
                        ShareButton(
                            url = shareUrl,
                            title = mediaItem.mediaMetadata.title.toString(),
                            image = mediaItem.mediaMetadata.artworkUri.toString(),
                            onClick = {
                                AnalyticsService.track(
                                    Click(
                                        elementId = mediaId,
                                        type = ElementType.BUTTON,
                                        name = "Share"
                                    )
                                )
                                socialProofViewModel.incrementShareCount(mediaId)
                            }
                        )
                    }
                }
            }
            IconButton(onClick = { MediaPlayerUIState.settingsDialogueVisible.postValue(true) }) {
                Icon(
                    imageVector = Icons.Outlined.Settings,
                    contentDescription = "Close Player",
                    tint = MaterialTheme.colorScheme.background,
                    modifier = Modifier.fillMaxWidth()
                )
            }
        }
    }
}

@Composable
private fun CenterControls() {
    val playerModel = LocalMediaPlayerViewModel.current
    val isPlaying by playerModel.isPlaying.observeAsState(false)
    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceEvenly,
        modifier = Modifier
            .fillMaxWidth()
            .height(100.dp)
    ) {
        IconButton(onClick = { playerModel.seekBack() }) {
            Icon(
                painterResource(R.drawable.rewind),
                contentDescription = "Rewind",
                modifier = Modifier.size(32.dp),
                tint = MaterialTheme.colorScheme.background
            )
        }
        if (isPlaying) {
            PauseButton()
        } else {
            PlayButton()
        }
        IconButton(onClick = { playerModel.seekForward() }) {
            Icon(
                painterResource(R.drawable.fast_forward),
                contentDescription = "Fast Forward",
                modifier = Modifier.size(32.dp),
                tint = MaterialTheme.colorScheme.background
            )
        }
    }
}

@Composable
private fun BottomControls() {
    val playerModel = LocalMediaPlayerViewModel.current
    val currentTime by playerModel.currentPosition.observeAsState(0L)
    val duration by playerModel.mediaItemDuration.observeAsState(0L)
    val currentOrientation = LocalConfiguration.current.orientation
    val activity = LocalContext.current.getActivity() ?: return
    val currentMode by MediaPlayerUIState.mode.observeAsState(PlayerMode.PortraitFull)
    Row {
        Column(Modifier.padding(bottom = 8.dp)) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 8.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "${currentTime.toHourMinSecString()} / ${duration.toHourMinSecString()}",
                    color = MaterialTheme.colorScheme.background,
                    style = typography(TextVariant.Caption)
                )
                IconButton(
                    onClick = {
                        if (currentOrientation == Configuration.ORIENTATION_PORTRAIT) {
                            activity.requestedOrientation =
                                ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE
                        } else {
                            activity.requestedOrientation = ActivityInfo.SCREEN_ORIENTATION_PORTRAIT
                        }
                    }
                ) {
                    if (currentOrientation == ActivityInfo.SCREEN_ORIENTATION_PORTRAIT) {
                        Icon(
                            painterResource(R.drawable.fullscreen),
                            contentDescription = "Enter Fullscreen",
                            modifier = Modifier.size(32.dp),
                            tint = MaterialTheme.colorScheme.background
                        )
                    } else {
                        Icon(
                            painterResource(R.drawable.fullscreen_exit),
                            contentDescription = "Exit Fullscreen",
                            modifier = Modifier.size(32.dp),
                            tint = MaterialTheme.colorScheme.background
                        )
                    }
                }
            }
            if (currentMode == PlayerMode.LandscapeFull) {
                Row {
                    ProgressSlider()
                }
            }
        }
    }
}

@Composable
private fun PauseButton() {
    val playerModel = LocalMediaPlayerViewModel.current
    val mode by MediaPlayerUIState.mode.observeAsState()
    val isMinimized = (mode == PlayerMode.LandscapeMini) || (mode == PlayerMode.PortraitMini)
    var color = MaterialTheme.colorScheme.background
    val scope = rememberCoroutineScope()
    var size = 120.dp
    if (isMinimized) {
        color = MaterialTheme.colorScheme.onSurface
        size = 35.dp
    }
    IconButton(
        onClick = {
            scope.launch {
                playerModel.pause()
            }
        }
    ) {
        Icon(
            painterResource(R.drawable.pause_mini),
            modifier = Modifier.size(size),
            contentDescription = "Pause Media",
            tint = color
        )
    }
}

@Composable
private fun PlayButton() {
    val mode by MediaPlayerUIState.mode.observeAsState()
    val playerModel = LocalMediaPlayerViewModel.current
    val isMinimized = (mode == PlayerMode.LandscapeMini) || (mode == PlayerMode.PortraitMini)
    var color = MaterialTheme.colorScheme.background
    var size = 120.dp
    if (isMinimized) {
        color = MaterialTheme.colorScheme.onSurface
        size = 35.dp
    }
    IconButton(onClick = { playerModel.play() }) {
        Icon(
            painterResource(R.drawable.play_mini),
            modifier = Modifier.size(size),
            contentDescription = "Play Media",
            tint = color
        )
    }
}

@Composable
private fun CloseButton() {
    val playerModel = LocalMediaPlayerViewModel.current
    val mode by MediaPlayerUIState.mode.observeAsState(PlayerMode.PortraitFull)
    val isMinimized = (mode == PlayerMode.LandscapeMini) || (mode == PlayerMode.PortraitMini)
    val tintColor =
        if (isMinimized)
            MaterialTheme.colorScheme.onSurface
        else
            MaterialTheme.colorScheme.background
    Box(
        Modifier
            .layoutId("closeButton"),
        contentAlignment = Alignment.Center
    ) {
        IconButton(onClick = {
            MediaPlayerUIState.reset()
            playerModel.stop()
        }) {
            Icon(
                painterResource(id = R.drawable.close),
                modifier = Modifier.fillMaxWidth(),
                contentDescription = "Close Player",
                tint = tintColor
            )
        }
    }
}

@Composable
fun ProgressSlider() {
    val isShowingControlOverlay by MediaPlayerUIState.controlsOverlayVisible.observeAsState(false)
    if (!isShowingControlOverlay) return
    val playerModel = LocalMediaPlayerViewModel.current
    val videoTime by playerModel.currentPosition.observeAsState(0f)
    val duration by playerModel.mediaItemDuration.observeAsState(0f)
    Box {
        Slider(
            value = videoTime.toFloat(),
            valueRange = 0F..duration.toFloat(),
            onValueChange = { newVal ->
                playerModel.seekTo(newVal.toLong()) //TODO: Fix - Laggy, as we're updating position on main thread (player must be accessed on main thread)
            },
            colors = SliderDefaults.colors(
                thumbColor = MaterialTheme.colorScheme.secondary,
                activeTrackColor = MaterialTheme.colorScheme.secondary
            ),
            modifier = Modifier
                .fillMaxWidth()
                .height(4.dp),
        )
    }
}

@Composable
fun PlaybackProgressIndicator(modifier: Modifier) {
    val playerModel = LocalMediaPlayerViewModel.current
    val currentPosition by playerModel.currentPosition.observeAsState(0L)
    val duration by playerModel.mediaItemDuration.observeAsState(0L)
    val progress = if (duration > 0L) (currentPosition / duration).toFloat() else 0f
    Box {
        LinearProgressIndicator(
            progress = { progress },
            modifier = modifier
                .fillMaxWidth(),
            color = MaterialTheme.colorScheme.secondary,
        )
    }
}
