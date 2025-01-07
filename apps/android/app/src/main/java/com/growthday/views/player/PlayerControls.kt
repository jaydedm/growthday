package com.growthday.views.player

import SocialProofViewModel
import android.content.pm.ActivityInfo
import android.content.res.Configuration
import androidx.compose.foundation.background
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.KeyboardArrowDown
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderColors
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.layoutId
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.core.view.WindowInsetsCompat
import androidx.lifecycle.viewmodel.compose.viewModel
import com.amplifyframework.datastore.generated.model.EntityType
import com.growthday.R
import com.growthday.enums.PlayerMode
import com.growthday.extensions.getCustomMetadata
import com.growthday.extensions.isLiveEvent
import com.growthday.extensions.toHourMinSecString
import com.growthday.getActivity
import com.growthday.models.mediaPlayer.rememberPlayerViewModel
import com.growthday.models.state.MediaPlayerUIState
import com.growthday.services.analytics.AnalyticsService
import com.growthday.services.analytics.Click
import com.growthday.services.analytics.ElementType
import com.growthday.styles.DayBreak
import com.growthday.styles.Neutral300
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.CastButton
import com.growthday.views.ShareButton
import kotlinx.coroutines.launch

@Composable
fun PlayerControlsOverlay() {
    val configuration = LocalConfiguration.current
    val currentOrientation by remember { mutableIntStateOf(configuration.orientation) }

    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier
            .background(color = Color.Black.copy(alpha = 0.5f))
            .then(
                if (currentOrientation == Configuration.ORIENTATION_LANDSCAPE) {
                    Modifier.statusBarsPadding()
                } else {
                    Modifier
                }
            )
    ) {
        Box(
            Modifier
                .fillMaxSize()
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
fun TopControls() {
    val playerModel = rememberPlayerViewModel()
    val currentMediaItem by playerModel.currentMediaItem.observeAsState()
    val socialProofViewModel: SocialProofViewModel = viewModel()


    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween,
        modifier = Modifier
            .fillMaxWidth()
    ) {
        MinimizeButton()
        Row {
            CastButton()

            currentMediaItem?.let { mediaItem ->
                mediaItem.mediaId.let { mediaId ->
                    mediaItem.getCustomMetadata()?.entityType?.let { entityType ->
                        if (entityType == EntityType.DAILYFIRE || entityType == EntityType.EVENT) {
                            mediaItem.getCustomMetadata()?.shareUrl?.let { shareUrl ->
                                ShareButton(
                                    url = shareUrl,
                                    title = mediaItem.mediaMetadata.title.toString(),
                                    image = mediaItem.mediaMetadata.artworkUri.toString(),
                                    color = rememberButtonTint(),
                                    onClick = {
                                        MediaPlayerUIState.resetLastControlInteractionTime()
                                        AnalyticsService.track(
                                            Click(
                                                elementId = mediaId,
                                                type = ElementType.BUTTON,
                                                name = "Share"
                                            )
                                        )
                                        socialProofViewModel.incrementShareCount()
                                    }
                                )
                            }
                        }
                    }
                }
            }

            CloseButton()
        }
    }
}

@Composable
fun CenterControls() {
    val playerModel = rememberPlayerViewModel()
    val isPlaying by playerModel.isPlaying.observeAsState(false)
    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceEvenly,
        modifier = Modifier
            .fillMaxWidth()
            .heightIn(
                min = 50.dp,
                max = 100.dp
            )
    ) {
        IconButton(onClick = {
            MediaPlayerUIState.resetLastControlInteractionTime()
            playerModel.seekBack()
        }) {
            Icon(
                painterResource(R.drawable.rewind),
                contentDescription = "Rewind",
                modifier = Modifier.size(32.dp),
                tint = rememberButtonTint()
            )
        }
        if (isPlaying) {
            PauseButton()
        } else {
            PlayButton()
        }
        IconButton(onClick = {
            MediaPlayerUIState.resetLastControlInteractionTime()
            playerModel.seekForward()
        }) {
            Icon(
                painterResource(R.drawable.fast_forward),
                contentDescription = "Fast Forward",
                modifier = Modifier.size(32.dp),
                tint = rememberButtonTint()
            )
        }
    }
}

@Composable
fun BottomControls() {
    val playerModel = rememberPlayerViewModel()
    val currentMediaItem by playerModel.currentMediaItem.observeAsState()
    val isLiveEvent = currentMediaItem?.isLiveEvent() == true
    val configuration = LocalConfiguration.current
    val currentTime by playerModel.currentPosition.observeAsState(0L)
    val playerMode by MediaPlayerUIState.mode.observeAsState(PlayerMode.FULL)
    val currentOrientation by remember { mutableIntStateOf(configuration.orientation) }
    val bottomPaddingDp = WindowInsetsCompat.Type.systemGestures().dp + 20.dp

    Row(
        modifier = Modifier
            .padding(bottom = 8.dp)
            .let { baseModifier ->
                var mod = baseModifier
                if (playerMode == PlayerMode.FULL && currentOrientation == Configuration.ORIENTATION_LANDSCAPE) {
                    mod = mod.then(
                        Modifier.padding(
                            bottom = bottomPaddingDp
                        )
                    )
                }
                mod
            }
    ) {
        Column {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(start = 8.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    if (!isLiveEvent) {
                        PlaybackTimeIndicator()
                    } else {
                        LiveEventCounters()
                    }
                }

                Row {
                    if (!isLiveEvent) {
                        SettingsButton(Modifier.size(24.dp))
                    }
                    ToggleFullScreenButton(
                        Modifier.size(28.dp)
                    )
                }
            }

            if (playerMode == PlayerMode.FULL && !isLiveEvent) {
                Row {
                    ProgressSlider()
                }
            }
        }
    }
}

@Composable
fun PlaybackTimeIndicator() {
    val playerModel = rememberPlayerViewModel()
    val currentTime by playerModel.currentPosition.observeAsState(0L)
    val duration by playerModel.mediaItemDuration.observeAsState(0L)

    Text(
        text = "${currentTime.toHourMinSecString()} / ${duration.toHourMinSecString()}",
        color = rememberButtonTint(),
        style = typography(TextVariant.Caption),
    )
}

@Composable
private fun LiveEventCounters() {
    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier
            .background(
                color = Color.Black.copy(alpha = 0.4f),
                shape = RoundedCornerShape(4.dp)
            )
            .padding(3.dp)
    ) {
        Box(
            modifier = Modifier
                .size(6.dp)
                .background(
                    color = DayBreak,
                    shape = CircleShape
                )
        )

        Spacer(modifier = Modifier.width(4.dp))

        Text(
            text = stringResource(R.string.live).uppercase(),
            color = rememberButtonTint(),
            style = typography(TextVariant.Caption)
        )
    }
    PlayerViewerCount()
}

@Composable
fun ToggleFullScreenButton(modifier: Modifier? = Modifier) {
    val currentOrientation = LocalConfiguration.current.orientation
    val activity = LocalContext.current.getActivity() ?: return
    IconButton(
        onClick = {
            MediaPlayerUIState.resetLastControlInteractionTime()
            if (currentOrientation == Configuration.ORIENTATION_PORTRAIT) {
                activity.requestedOrientation =
                    ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE
            } else {
                activity.requestedOrientation =
                    ActivityInfo.SCREEN_ORIENTATION_PORTRAIT
            }
        }
    ) {
        if (currentOrientation == ActivityInfo.SCREEN_ORIENTATION_PORTRAIT) {
            Icon(
                painterResource(R.drawable.fullscreen),
                contentDescription = "Enter Fullscreen",
                modifier = modifier ?: Modifier,
                tint = rememberButtonTint()
            )
        } else {
            Icon(
                painterResource(R.drawable.fullscreen_exit),
                contentDescription = "Exit Fullscreen",
                modifier = modifier ?: Modifier,
                tint = rememberButtonTint()
            )
        }
    }
}

@Composable
fun MinimizeButton() {
    val scope = rememberCoroutineScope()
    IconButton(
        onClick = {
            scope.launch {
                MediaPlayerUIState.mode.postValue(PlayerMode.MINI)
            }
        }) {
        Icon(
            imageVector = Icons.Filled.KeyboardArrowDown,
            contentDescription = "Toggle Miniplayer",
            tint = rememberButtonTint(),
            modifier = Modifier.fillMaxWidth()
        )
    }
}

@Composable
fun SettingsButton(modifier: Modifier? = Modifier) {
    IconButton(onClick = {
        MediaPlayerUIState.settingsDialogueVisible.postValue(true)
        MediaPlayerUIState.resetLastControlInteractionTime()
    }) {
        Icon(
            imageVector = Icons.Outlined.Settings,
            contentDescription = "Player Settings",
            tint = rememberButtonTint(),
            modifier = modifier ?: Modifier
        )
    }
}

@Composable
fun PauseButton(
    buttonSize: Dp = 120.dp,
    canModify: Boolean = true
) {
    var size = buttonSize
    val playerModel = rememberPlayerViewModel()
    val dragProgress by MediaPlayerUIState.dragProgress.observeAsState(0f)

    if (dragProgress < 0.3f && canModify) {
        size = 35.dp
    }
    IconButton(
        onClick = {
            playerModel.pause()
            MediaPlayerUIState.resetLastControlInteractionTime()
        }
    ) {
        Icon(
            painterResource(R.drawable.pause_mini),
            modifier = Modifier.size(size),
            contentDescription = "Pause Media",
            tint = rememberButtonTint()
        )
    }
}

@Composable
fun PlayButton(
    buttonSize: Dp = 120.dp,
    canModify: Boolean = true
) {
    var size = buttonSize
    val playerModel = rememberPlayerViewModel()
    val dragProgress by MediaPlayerUIState.dragProgress.observeAsState(0f)
    if (dragProgress < 0.3f && canModify) {
        size = 35.dp
    }
    IconButton(
        onClick = {
            playerModel.play()
            MediaPlayerUIState.resetLastControlInteractionTime()
        }
    ) {
        Icon(
            painterResource(R.drawable.play_mini),
            modifier = Modifier.size(size),
            contentDescription = "Play Media",
            tint = rememberButtonTint()
        )
    }
}

@Composable
fun CloseButton() {
    val playerModel = rememberPlayerViewModel()
    val keyboardController = LocalSoftwareKeyboardController.current

    Box(
        Modifier
            .layoutId("closeButton"),
        contentAlignment = Alignment.Center
    ) {
        IconButton(onClick = {
            MediaPlayerUIState.reset()
            keyboardController?.hide()
            playerModel.stop()
        }) {
            Icon(
                painterResource(id = R.drawable.close),
                modifier = Modifier.fillMaxWidth(),
                contentDescription = "Close Player",
                tint = rememberButtonTint()
            )
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ProgressSlider() {
    val playerModel = rememberPlayerViewModel()
    val currentMediaItem by playerModel.currentMediaItem.observeAsState(null)
    val isShowingControlOverlay by MediaPlayerUIState.controlsOverlayVisible.observeAsState(true)
    val isDailyFireSlider =
        currentMediaItem?.getCustomMetadata()?.entityType == EntityType.DAILYFIRE
    if (!isShowingControlOverlay && !isDailyFireSlider) return

    val videoTime by playerModel.currentPosition.observeAsState(0f)
    val duration by playerModel.mediaItemDuration.observeAsState(0f)


    var colors: SliderColors = SliderDefaults.colors().copy(
        thumbColor = MaterialTheme.colorScheme.secondary,
        activeTrackColor = MaterialTheme.colorScheme.secondary,
        inactiveTrackColor = Neutral300
    )

    if (isDailyFireSlider) {
        colors = SliderDefaults.colors().copy(
            thumbColor = Neutral300,
            activeTrackColor = Neutral300.copy(alpha = 0.8f),
            inactiveTrackColor = Neutral300.copy(alpha = 0.5f)
        )
    }

    Slider(
        value = videoTime.toFloat(),
        valueRange = 0F..duration.toFloat(),
        onValueChange = { newVal ->
            playerModel.seekTo(newVal.toLong())
            MediaPlayerUIState.resetLastControlInteractionTime()
        },
        colors = colors,
        thumb = {
            SliderDefaults.Thumb(
                interactionSource = remember { MutableInteractionSource() },
                enabled = true,
                thumbSize = DpSize(5.dp, 20.dp),
                modifier = Modifier.padding(0.dp),
                colors = colors
            )
        },
        modifier = Modifier
            .fillMaxWidth()
            .height(4.dp)
    )
}

@Composable
fun PlaybackProgressIndicator(
    modifier: Modifier,
    color: Color = MaterialTheme.colorScheme.secondary
) {
    val playerModel = rememberPlayerViewModel()
    val currentMediaItem by playerModel.currentMediaItem.observeAsState(null)
    val isLiveEvent = currentMediaItem?.isLiveEvent() == true
    val currentPosition by playerModel.currentPosition.observeAsState(0L)
    val duration by playerModel.mediaItemDuration.observeAsState(0L)
    val progress = if (duration > 0L) (currentPosition.toFloat() / duration) else 0f

    Box {
        LinearProgressIndicator(
            progress = {
                if (isLiveEvent) 1f else progress
            },
            modifier = modifier
                .fillMaxWidth(),
            color = color,
        )
    }
}

@Composable
fun rememberButtonTint(): Color {
    val mode by MediaPlayerUIState.mode.observeAsState()
    val surfaceContainerLow = MaterialTheme.colorScheme.surfaceContainerLow
    val onSurface = MaterialTheme.colorScheme.onSurface

    if (isSystemInDarkTheme()) {
        return onSurface
    }

    return remember(mode) {
        if (mode == PlayerMode.MINI) {
            onSurface
        } else {
            surfaceContainerLow
        }
    }
}
