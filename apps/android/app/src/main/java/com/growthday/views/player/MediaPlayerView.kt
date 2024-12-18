package com.growthday.views.player

import android.content.res.Configuration
import android.view.ViewGroup
import android.widget.FrameLayout
import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.background
import androidx.compose.foundation.basicMarquee
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectVerticalDragGestures
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.systemBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.view.WindowInsetsCompat
import androidx.lifecycle.MutableLiveData
import androidx.media3.common.util.UnstableApi
import androidx.media3.ui.PlayerView
import coil.compose.SubcomposeAsyncImage
import coil.compose.SubcomposeAsyncImageContent
import com.amplifyframework.datastore.generated.model.AssetType
import com.amplifyframework.datastore.generated.model.EntityType
import com.growthday.R
import com.growthday.extensions.getCustomMetadata
import com.growthday.extensions.isLiveEvent
import com.growthday.extensions.isTextLesson
import com.growthday.models.SnackbarManager
import com.growthday.models.mediaPlayer.PlayerState
import com.growthday.models.mediaPlayer.rememberPlayerViewModel
import com.growthday.navigation.LocalAuthNavController
import com.growthday.navigation.Screen
import com.growthday.services.MediaPlayerService
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.KeepScreenIdle
import com.growthday.utils.KeepScreenOn
import com.growthday.views.ShimmerLoadingIndicator
import kotlinx.coroutines.delay

object MediaPlayerUIState {
    const val CONTROLS_HIDE_DELAY = 5000L
    val isVisible = MutableLiveData(false)
    var controlsOverlayVisible by mutableStateOf(true)
    var lastControlInteractionTime by mutableLongStateOf(System.currentTimeMillis())
    val controlsOverlayHeight = MutableLiveData(1F)
    val playerContainerWidth = MutableLiveData(0.dp)
    val playerContainerHeight = MutableLiveData(0.dp)
    val playerWidth = MutableLiveData(0.dp)
    val mode = MutableLiveData(PlayerMode.PortraitFull)
    val shouldApplyWindowInsets = MutableLiveData(true)
    val progressSliderVerticalOffset = MutableLiveData(0.dp)
    val settingsDialogueVisible = MutableLiveData(false)

    fun reset() {
        isVisible.value = false
        controlsOverlayVisible = true
        controlsOverlayHeight.value = 1F
        playerContainerWidth.value = 0.dp
        playerContainerHeight.value = 0.dp
        playerWidth.value = 0.dp
        mode.value = PlayerMode.PortraitFull
        shouldApplyWindowInsets.value = true
        progressSliderVerticalOffset.value = 0.dp
        settingsDialogueVisible.value = false
    }

    fun resetLastControlInteractionTime() {
        lastControlInteractionTime = System.currentTimeMillis()
    }
}

enum class PlayerMode {
    LandscapeFull, LandscapeMini, PortraitFull, PortraitMini, Bricked
}

@Composable
fun MediaPlayerView(paddingValues: PaddingValues) {
    val playerModel = rememberPlayerViewModel()
    val isPlaying by playerModel.isPlaying.observeAsState(false)
    val playerState by playerModel.playerState.collectAsState(PlayerState.LOADING)
    val currentMediaItem by playerModel.currentMediaItem.observeAsState(null)
    val screenDensity = LocalDensity.current
    val configuration = LocalConfiguration.current
    val screenHeightPx = with(screenDensity) { configuration.screenHeightDp.dp.roundToPx() }
    val screenWidthPx = with(screenDensity) { configuration.screenWidthDp.dp.roundToPx() }
    val maxHeight = screenHeightPx.dp - WindowInsetsCompat.Type.systemBars().dp
    val maxWidth = screenWidthPx.dp
    val minHeight = 70.dp
    val minWidth = 120.dp
    val maxLandscapeMiniPlayerWidth = 400.dp
    val shouldApplyWindowInsets by MediaPlayerUIState.shouldApplyWindowInsets.observeAsState(true)
    val currentPlayerContainerWidth by MediaPlayerUIState.playerContainerWidth.observeAsState(0.dp)
    val currentMode by MediaPlayerUIState.mode.observeAsState(PlayerMode.PortraitFull)
    val settingsDialogVisible by MediaPlayerUIState.settingsDialogueVisible.observeAsState(false)
    val currentPlayerContainerHeight by MediaPlayerUIState.playerContainerHeight.observeAsState(
        maxHeight
    )
    val authNavController = LocalAuthNavController.current
    val keyboardController = LocalSoftwareKeyboardController.current

    LaunchedEffect(playerState) {
        if (playerState == PlayerState.ERROR) {
            MediaPlayerUIState.reset()
            playerModel.stop()
            SnackbarManager.show(
                "An error occurred while playing the media."
            )
        }
    }

    LaunchedEffect(configuration.orientation) {
        when (configuration.orientation) {
            Configuration.ORIENTATION_PORTRAIT -> {
                if (currentPlayerContainerHeight == minHeight) {
                    MediaPlayerUIState.mode.value = PlayerMode.PortraitMini
                } else {
                    MediaPlayerUIState.mode.value = PlayerMode.PortraitFull
                }
            }

            Configuration.ORIENTATION_LANDSCAPE -> {
                if (currentPlayerContainerHeight == minHeight) {
                    MediaPlayerUIState.mode.value = PlayerMode.LandscapeMini
                } else {
                    MediaPlayerUIState.mode.value = PlayerMode.LandscapeFull
                }
            }
        }
    }

    LaunchedEffect(currentMode) {
        if (currentMode == PlayerMode.PortraitMini || currentMode == PlayerMode.LandscapeMini) {
            keyboardController?.hide()
        }
        when (currentMode) {

            PlayerMode.PortraitFull, PlayerMode.Bricked -> {
                MediaPlayerUIState.playerContainerWidth.postValue(maxWidth)
                MediaPlayerUIState.playerContainerHeight.postValue(maxHeight)
                MediaPlayerUIState.playerWidth.postValue(maxWidth)
                MediaPlayerUIState.shouldApplyWindowInsets.postValue(true)
                MediaPlayerUIState.controlsOverlayHeight.postValue(1F)
                MediaPlayerUIState.progressSliderVerticalOffset.postValue(0.dp)
            }

            PlayerMode.PortraitMini -> {
                MediaPlayerUIState.playerContainerWidth.postValue(maxWidth)
                MediaPlayerUIState.playerContainerHeight.postValue(minHeight)
                MediaPlayerUIState.playerWidth.postValue(minWidth)
                MediaPlayerUIState.shouldApplyWindowInsets.postValue(false)
                MediaPlayerUIState.controlsOverlayHeight.postValue(1F)
                MediaPlayerUIState.progressSliderVerticalOffset.postValue(0.dp)
            }

            PlayerMode.LandscapeFull -> {
                MediaPlayerUIState.playerContainerWidth.postValue(maxWidth)
                MediaPlayerUIState.playerContainerHeight.postValue(maxHeight)
                MediaPlayerUIState.playerWidth.postValue(maxWidth)
                MediaPlayerUIState.shouldApplyWindowInsets.postValue(false)
                MediaPlayerUIState.controlsOverlayHeight.postValue(0.75F)
                MediaPlayerUIState.progressSliderVerticalOffset.postValue((-35).dp)
            }

            PlayerMode.LandscapeMini -> {
                MediaPlayerUIState.playerContainerWidth.postValue(maxLandscapeMiniPlayerWidth)
                MediaPlayerUIState.playerContainerHeight.postValue(minHeight)
                MediaPlayerUIState.playerWidth.postValue(minWidth)
                MediaPlayerUIState.shouldApplyWindowInsets.postValue(false)
                MediaPlayerUIState.controlsOverlayHeight.postValue(1F)
                MediaPlayerUIState.progressSliderVerticalOffset.postValue(0.dp)
            }

            else -> {}
        }
    }

    if (isPlaying) {
        KeepScreenOn()
    } else {
        KeepScreenIdle()
    }

    BackHandler(enabled = !isPlayerMinimized(currentMode)) {
        updatePlayerMode(
            orientation = configuration.orientation,
            currentMode = currentMode
        )
    }

    Box(
        Modifier
            .fillMaxSize()
            .let { baseModifier ->
                var mod = baseModifier
                if (shouldApplyWindowInsets) {
                    mod = mod.then(Modifier.systemBarsPadding())
                }
                mod
            },
    ) {
        val mode by MediaPlayerUIState.mode.observeAsState(PlayerMode.PortraitFull)
        val bottomPaddingDp = paddingValues.calculateBottomPadding().value.dp
        val yOffset = when (mode) {
            PlayerMode.PortraitMini, PlayerMode.LandscapeMini -> (-bottomPaddingDp)
            else -> 0.dp
        }
        if (settingsDialogVisible) {
            SettingsDialog()
        }
        // PLAYER CONTAINER
        Box(Modifier
            .align(Alignment.BottomCenter)
            .offset(
                y = animateDpAsState(
                    targetValue = yOffset, animationSpec = tween()
                ).value
            )
            .height(
                animateDpAsState(
                    targetValue = currentPlayerContainerHeight, animationSpec = tween()
                ).value
            )
            .width(
                animateDpAsState(
                    targetValue = currentPlayerContainerWidth, animationSpec = tween()
                ).value
            )
            .background(MaterialTheme.colorScheme.background)
            .clickable(
                enabled = isPlayerMinimized(currentMode),
                indication = null,
                interactionSource = remember { MutableInteractionSource() }) {
                updatePlayerMode(
                    configuration.orientation, currentMode
                )
            }
            .pointerInput(currentMode) {
                if (currentMode != PlayerMode.Bricked) {
                    detectVerticalDragGestures(onDragEnd = {
                        updatePlayerMode(
                            configuration.orientation, currentMode
                        )
                    }) { change, dragAmount ->
                        change.consume()
                        val newHeight =
                            (currentPlayerContainerHeight - (dragAmount * .5F).dp).coerceIn(
                                minHeight, maxHeight
                            )
                        MediaPlayerUIState.playerContainerHeight.postValue(newHeight)

                        val heightRatio = (newHeight - minHeight) / (maxHeight - minHeight)
                        MediaPlayerUIState.playerWidth.postValue(minWidth + (maxWidth - minWidth) * heightRatio)
                    }
                }
            }) {
            Box(
                Modifier
                    .align(Alignment.TopStart)
                    .let { baseModifier ->
                        var mod = baseModifier
                        if (currentMode == PlayerMode.LandscapeFull) {
                            mod = mod.then(
                                Modifier.background(Color.Black)
                            )
                        }
                        mod
                    },
            ) {
                Column {
                    when (playerState) {
                        PlayerState.LOADING -> {
                            Box(modifier = Modifier.aspectRatio(16f / 9f)) {
                                ShimmerLoadingIndicator()
                            }
                        }

                        PlayerState.READY -> {
                            val isDailyFire =
                                currentMediaItem?.getCustomMetadata()?.entityType == EntityType.DAILYFIRE
                            val isLiveEvent = currentMediaItem?.isLiveEvent() == true
                            if (isDailyFire) {
                                FullScreenDailyFirePlayer()
                            } else {
                                Player(isLiveEvent)
                                if (currentMode == PlayerMode.PortraitFull) {
                                    Box {
                                        if (!MediaPlayerUIState.controlsOverlayVisible) {
                                            PlaybackProgressIndicator(modifier = Modifier.height(4.dp))
                                        }
                                        ProgressSlider()
                                    }
                                    Spacer(modifier = Modifier.padding(6.dp))
                                }
                            }
                        }

                        else -> {}
                    }
                    if (currentMode == PlayerMode.PortraitFull || currentMode == PlayerMode.Bricked) {
                        PlayerDetailsView {
                            MediaPlayerUIState.mode.postValue(PlayerMode.PortraitMini)
                            authNavController.navigate("${Screen.PublicProfile.route}/$it")
                        }
                    }
                }
            }
            Box(
                Modifier.align(Alignment.BottomEnd)
            ) {
                MiniPlayerContentView(maxWidth, maxLandscapeMiniPlayerWidth, minHeight)
            }
        }
    }
}

/**
 * Container holding MiniPlayer controls and Mini player details
 * */
@Composable
private fun MiniPlayerContentView(maxWidth: Dp, maxLandscapeMiniPlayerWidth: Dp, minHeight: Dp) {
    val playerModel = rememberPlayerViewModel()
    val currentMediaItem by playerModel.currentMediaItem.observeAsState(null)
    val currentMode by MediaPlayerUIState.mode.observeAsState()
    val currentPlayerWidth by MediaPlayerUIState.playerWidth.observeAsState(maxWidth)
    val configuration = LocalConfiguration.current

    // Don't reserve space for the Video thumbnail when playing audio/text only content. No video playback to display
    val shouldReserveSpaceForVideo =
        currentMediaItem?.getCustomMetadata()?.assetType != AssetType.AUDIO_URL &&
            currentMediaItem?.isTextLesson() == false

    AnimatedVisibility(
        visible = (currentMode == PlayerMode.PortraitMini || currentMode == PlayerMode.LandscapeMini),
        enter = fadeIn(animationSpec = tween(durationMillis = 300)),
        exit = fadeOut(animationSpec = tween(durationMillis = 50))
    ) {
        Box(
            Modifier
                .animateContentSize()
                .height(
                    animateDpAsState(
                        targetValue = minHeight, animationSpec = tween()
                    ).value
                )
                .let { baseModifier ->
                    var mod = baseModifier
                    if (shouldReserveSpaceForVideo) {
                        mod = mod.then(
                            Modifier.width(
                                animateDpAsState(
                                    targetValue = if (currentMode == PlayerMode.PortraitMini) (configuration.screenWidthDp.dp - currentPlayerWidth)
                                    else (maxLandscapeMiniPlayerWidth - currentPlayerWidth),
                                    animationSpec = tween()
                                ).value
                            )
                        )
                    }
                    mod
                },
            contentAlignment = Alignment.Center
        ) {
            Column(
                Modifier.fillMaxSize(),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Row(
                    Modifier
                        .fillMaxWidth()
                        .height(65.dp)
                        .padding(start = 16.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Box(
                        Modifier
                            .fillMaxWidth(0.6F)
                            .basicMarquee()
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            if (currentMediaItem?.getCustomMetadata()?.entityType == EntityType.DAILYFIRE) {
                                Text(
                                    text = "🔥",
                                    style = typography(TextVariant.Heading3),
                                )
                                Column {
                                    Text(
                                        text = stringResource(R.string.daily_fire),
                                        style = typography(TextVariant.Heading5)
                                    )
                                    Title(
                                        variant = TextVariant.BodySmall,
                                        color = MaterialTheme.colorScheme.onSurface
                                    )
                                }
                            } else {
                                Title(variant = TextVariant.Heading5)
                            }
                        }
                    }
                    MiniPlayerControls()
                }
                PlaybackProgressIndicator(modifier = Modifier.height(2.dp))
            }
        }
    }
}

fun updatePlayerMode(orientation: Int, currentMode: PlayerMode) {
    if (orientation == Configuration.ORIENTATION_PORTRAIT) {
        when (currentMode) {
            PlayerMode.PortraitFull -> MediaPlayerUIState.mode.postValue(PlayerMode.PortraitMini)

            PlayerMode.PortraitMini -> MediaPlayerUIState.mode.postValue(PlayerMode.PortraitFull)

            else -> {}
        }
    } else {
        when (currentMode) {
            PlayerMode.LandscapeFull -> MediaPlayerUIState.mode.postValue(PlayerMode.LandscapeMini)

            PlayerMode.LandscapeMini -> MediaPlayerUIState.mode.postValue(PlayerMode.LandscapeFull)

            else -> {}
        }
    }
}

@androidx.annotation.OptIn(UnstableApi::class)
@Composable
private fun Player(isLiveEvent: Boolean) {
    val playerModel = rememberPlayerViewModel()
    val controlsOverlayVisible = MediaPlayerUIState.controlsOverlayVisible
    val currentMode by MediaPlayerUIState.mode.observeAsState(PlayerMode.PortraitFull)
    val currentPlayerWidth by MediaPlayerUIState.playerWidth.observeAsState(0.dp)
    val currentMediaItem by playerModel.currentMediaItem.observeAsState(null)
    val isCasting by MediaPlayerService.isCasting.observeAsState(false)
    val isMinimized = isPlayerMinimized(currentMode)
    val isMediaBricked = MediaPlayerUIState.mode.value == PlayerMode.Bricked

    // When the Player view opens, reset the last control interaction time
    // so the controls don't hide immediately after opening
    // TODO: When refactoring, UI state would be better managed via a viewmodel most likely
    LaunchedEffect(Unit) {
        MediaPlayerUIState.resetLastControlInteractionTime()
    }

    // When the time of the last media player controls interaction changes,
    // start observe time since last tap - if it's been longer than CONTROLS_HIDE_DELAY,
    // hide the control overlay.
    LaunchedEffect(MediaPlayerUIState.lastControlInteractionTime) {
        while (true) {
            delay(100) // Check every 100ms
            if (System.currentTimeMillis() - MediaPlayerUIState.lastControlInteractionTime >= MediaPlayerUIState.CONTROLS_HIDE_DELAY) {
                MediaPlayerUIState.controlsOverlayVisible = false
            }
        }
    }

    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier
            .animateContentSize()
            .width(
                animateDpAsState(
                    targetValue = currentPlayerWidth, animationSpec = tween()
                ).value
            )
            .clickable(
                enabled = !isMinimized
            ) {
                MediaPlayerUIState.controlsOverlayVisible = !controlsOverlayVisible
                MediaPlayerUIState.resetLastControlInteractionTime()
            },
    ) {
        Box(Modifier.aspectRatio(16F / 9F)) {
            if (isCasting) {
                SubcomposeAsyncImage(
                    model = currentMediaItem?.mediaMetadata?.artworkUri,
                    error = { /* TODO */ },
                    success = {
                        SubcomposeAsyncImageContent(
                            modifier = Modifier.fillMaxWidth()
                        )
                    },
                    contentDescription = currentMediaItem?.mediaMetadata?.title.toString()
                )
            } else {
                AndroidView(factory = { ctx ->
                    PlayerView(ctx).apply {
                        player = MediaPlayerService.mediaSession?.player
                        useArtwork = true
                        useController = false
                        layoutParams = FrameLayout.LayoutParams(
                            ViewGroup.LayoutParams.MATCH_PARENT,
                            ViewGroup.LayoutParams.MATCH_PARENT,
                        )
                    }
                }, update = {
                    it.player = MediaPlayerService.mediaSession?.player
                })
            }
        }
        if (controlsOverlayVisible && !isMinimized && !isMediaBricked) {
            PlayerControlsOverlay(isLiveEvent)
        }
        BrickedContentOverlay()
    }
}

@Composable
private fun isPlayerMinimized(currentMode: PlayerMode?) =
    (currentMode == PlayerMode.LandscapeMini || currentMode == PlayerMode.PortraitMini)

@Composable
fun HideMiniPlayer() {
    val wasInitiallyVisible = MediaPlayerUIState.isVisible.value == true

    DisposableEffect(Unit) {
        if (wasInitiallyVisible) {
            MediaPlayerUIState.isVisible.value = false
        }

        onDispose {
            if (wasInitiallyVisible) {
                MediaPlayerUIState.isVisible.value = true
            }
        }
    }
}
