package com.growthday.growthday.views.player

import android.content.pm.ActivityInfo
import android.content.res.Configuration
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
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
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.layoutId
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.dp
import com.growthday.growthday.R
import com.growthday.growthday.getActivity
import com.growthday.growthday.models.MediaPlayerModel
import com.growthday.growthday.models.MediaPlayerModel.toHourMinSecString
import com.growthday.growthday.styles.TextVariant
import com.growthday.growthday.styles.typography

@Composable
fun PlayerControlsOverlay() {
    // TODO: Re-implement controls fade out after xMillis
    val controlOverlayHeight by MediaPlayerUIState.controlsOverlayHeight.observeAsState(1F)
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(color = Color.Black.copy(alpha = 0.5f)),
        contentAlignment = Alignment.Center,

        ) {
        Box(Modifier.fillMaxHeight(controlOverlayHeight)) {
            Row(Modifier.align(Alignment.TopCenter)) {
                TopControls()
            }
            Row(Modifier.align(Alignment.Center)) {
                CenterControls()
            }
            Row(
                Modifier
                    .align(Alignment.BottomEnd)
                    .height(50.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                BottomControls()
            }
        }
    }
}

@Composable
fun MiniPlayerControls() {
    val isPlaying = MediaPlayerModel.isPlaying.observeAsState(false)
    Box {
        Row(
            horizontalArrangement = Arrangement.SpaceEvenly,
            verticalAlignment = Alignment.CenterVertically
        ) {
            if (isPlaying.value) {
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
    // TODO: Share button
    val currentMode by MediaPlayerUIState.mode.observeAsState(PlayerMode.PortraitFull)
    val orientation = LocalConfiguration.current.orientation

    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        IconButton(
            onClick = {
                updatePlayerMode(orientation, currentMode)
            }) {
            Icon(
                modifier = Modifier.fillMaxWidth(),
                imageVector = Icons.Filled.KeyboardArrowDown,
                contentDescription = "Toggle Miniplayer",
                tint = MaterialTheme.colorScheme.background
            )
        }
        IconButton(onClick = { MediaPlayerUIState.settingsDialogueVisible.postValue(true) }) {
            Icon(
                imageVector = Icons.Outlined.Settings,
                modifier = Modifier.fillMaxWidth(),
                contentDescription = "Close Player",
                tint = MaterialTheme.colorScheme.background
            )
        }
    }
}

@Composable
private fun CenterControls() {
    val isPlaying = MediaPlayerModel.isPlaying.observeAsState(false)
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .height(100.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceEvenly
    ) {
        // TODO: Only display if there is a previous media item?
        IconButton(onClick = { MediaPlayerModel.previousMediaItem() }) {
            Icon(
                painterResource(R.drawable.skip_previous),
                contentDescription = "Previous Media",
                modifier = Modifier.size(32.dp),
                tint = MaterialTheme.colorScheme.background
            )
        }
        IconButton(onClick = { MediaPlayerModel.seekBack() }) {
            Icon(
                painterResource(R.drawable.rewind),
                contentDescription = "Rewind",
                modifier = Modifier.size(32.dp),
                tint = MaterialTheme.colorScheme.background
            )
        }
        if (isPlaying.value) {
            PauseButton()
        } else {
            PlayButton()
        }
        IconButton(onClick = { MediaPlayerModel.seekForward() }) {
            Icon(
                painterResource(R.drawable.fast_forward),
                contentDescription = "Fast Forward",
                modifier = Modifier.size(32.dp),
                tint = MaterialTheme.colorScheme.background
            )
        }
        // TODO: Only display if there is a next media item?
        IconButton(onClick = { MediaPlayerModel.nextMediaItem() }) {
            Icon(
                painterResource(R.drawable.skip_next),
                contentDescription = "Next Media",
                modifier = Modifier.size(32.dp),
                tint = MaterialTheme.colorScheme.background
            )
        }
    }
}

@Composable
private fun BottomControls() {
    Row {
        val currentTime = MediaPlayerModel.currentTime.observeAsState(0L)
        val duration = MediaPlayerModel.totalDuration.observeAsState(0L)
        val currentOrientation = LocalConfiguration.current.orientation
        val activity = LocalContext.current.getActivity() ?: return
        Column(Modifier.padding(bottom = 8.dp)) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 8.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "${currentTime.value.toHourMinSecString()} / ${duration.value.toHourMinSecString()}",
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
        }
    }
}

@Composable
private fun PauseButton() {
    val mode by MediaPlayerUIState.mode.observeAsState()
    val isMinimized = (mode == PlayerMode.LandscapeMini) || (mode == PlayerMode.PortraitMini)
    var color = MaterialTheme.colorScheme.background
    var size = 120.dp
    if (isMinimized) {
        color = MaterialTheme.colorScheme.onSurface
        size = 35.dp
    }
    IconButton(onClick = { MediaPlayerModel.pause() }) {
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
    val isMinimized = (mode == PlayerMode.LandscapeMini) || (mode == PlayerMode.PortraitMini)
    var color = MaterialTheme.colorScheme.background
    var size = 120.dp
    if (isMinimized) {
        color = MaterialTheme.colorScheme.onSurface
        size = 35.dp
    }
    IconButton(onClick = { MediaPlayerModel.play() }) {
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
            MediaPlayerModel.exoPlayer.value?.stop()
            MediaPlayerUIState.reset()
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
    val videoTime = MediaPlayerModel.currentTime.observeAsState(0f)
    val duration = MediaPlayerModel.totalDuration.observeAsState(0f)
    val isShowingControlOverlay by MediaPlayerUIState.controlsOverlayVisible.observeAsState(false)
    val currentMode by MediaPlayerUIState.mode.observeAsState(PlayerMode.PortraitFull)
    val progressSliderVerticalOffset by MediaPlayerUIState.progressSliderVerticalOffset.observeAsState(
        0.dp
    )
    Box(
        Modifier.offset(
            x = 0.dp,
            y = animateDpAsState(
                targetValue = progressSliderVerticalOffset,
                animationSpec = LocalAnimationSpec.current
            ).value
        )
    ) {

        if (currentMode == PlayerMode.PortraitFull) {
            LinearProgressIndicator(
                progress = { videoTime.value.toFloat() / duration.value.toFloat() },
                color = MaterialTheme.colorScheme.secondary,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(4.dp)
            )
        }

        if (
            isShowingControlOverlay &&
            (currentMode == PlayerMode.PortraitFull || currentMode == PlayerMode.LandscapeFull)
        ) {
            Slider(
                value = videoTime.value.toFloat(),
                onValueChange = { MediaPlayerModel.exoPlayer.value?.seekTo(it.toLong()) },
                valueRange = 0F..duration.value.toFloat(),
                colors =
                SliderDefaults.colors(
                    thumbColor = MaterialTheme.colorScheme.secondary,
                    activeTrackColor = MaterialTheme.colorScheme.secondary
                ),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(4.dp),
            )
        }
    }
}
