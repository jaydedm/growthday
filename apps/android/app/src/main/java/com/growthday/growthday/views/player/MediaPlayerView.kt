package com.growthday.growthday.views.player

import android.content.res.Configuration
import android.view.ViewGroup
import android.widget.FrameLayout
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.ExitTransition
import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectVerticalDragGestures
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.systemBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.wrapContentHeight
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.layoutId
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.view.WindowInsetsCompat
import androidx.lifecycle.MutableLiveData
import androidx.media3.common.Player
import androidx.media3.ui.PlayerView
import com.growthday.growthday.models.MediaPlayerModel
import com.growthday.growthday.styles.TextVariant
import com.growthday.growthday.styles.typography

val LocalAnimationSpec = compositionLocalOf { tween<Dp>(durationMillis = 200) }

object MediaPlayerUIState {
    val isVisible = MutableLiveData(false)
    val controlsOverlayVisible = MutableLiveData(true)
    val controlsOverlayHeight = MutableLiveData(1F)
    val playerContainerWidth = MutableLiveData(0.dp)
    val playerContainerHeight = MutableLiveData(0.dp)
    val playerContainerYOffset = MutableLiveData(0.dp)
    val playerWidth = MutableLiveData(0.dp)
    val mode = MutableLiveData(PlayerMode.PortraitFull)
    val shouldApplyWindowInsets = MutableLiveData(true)
    val progressSliderVerticalOffset = MutableLiveData(0.dp)
    val settingsDialogueVisible = MutableLiveData(false)

    fun reset() {
        isVisible.value = false
        controlsOverlayVisible.value = true
        controlsOverlayHeight.value = 1F
        playerContainerWidth.value = 0.dp
        playerContainerHeight.value = 0.dp
        playerContainerYOffset.value = 0.dp
        playerWidth.value = 0.dp
        mode.value = PlayerMode.PortraitFull
        shouldApplyWindowInsets.value = true
        progressSliderVerticalOffset.value = 0.dp
        settingsDialogueVisible.value = false
    }
}

enum class PlayerMode {
    LandscapeFull,
    LandscapeMini,
    PortraitFull,
    PortraitMini,
}

@Composable
fun MediaPlayerView() {
    // TODO: Make sure offsets are consistent across screen sizes
    val screenDensity = LocalDensity.current
    val configuration = LocalConfiguration.current
    val screenHeightPx = with(screenDensity) { configuration.screenHeightDp.dp.roundToPx() }
    val screenWidthPx = with(screenDensity) { configuration.screenWidthDp.dp.roundToPx() }
    val maxHeight = screenHeightPx.dp - WindowInsetsCompat.Type.systemBars().dp
    val maxWidth = screenWidthPx.dp
    val minHeight = 65.dp
    val minWidth = 120.dp
    val maxYOffset = ((-90).dp) // 90.dp is the height of bottom nav bar
    val maxLandscapeMiniPlayerWidth = 400.dp
    val shouldApplyWindowInsets by MediaPlayerUIState.shouldApplyWindowInsets.observeAsState(true)
    val currentYOffset by MediaPlayerUIState.playerContainerYOffset.observeAsState(0.dp)
    val currentPlayerContainerWidth by MediaPlayerUIState.playerContainerWidth.observeAsState(0.dp)
    val currentMode by MediaPlayerUIState.mode.observeAsState(PlayerMode.PortraitFull)
    val settingsDialogVisible by MediaPlayerUIState.settingsDialogueVisible.observeAsState(false)
    val currentPlayerContainerHeight by MediaPlayerUIState.playerContainerHeight.observeAsState(
        maxHeight
    )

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
        when (currentMode) {

            PlayerMode.PortraitFull -> {
                MediaPlayerUIState.playerContainerWidth.postValue(maxWidth)
                MediaPlayerUIState.playerContainerHeight.postValue(maxHeight)
                MediaPlayerUIState.playerWidth.postValue(maxWidth)
                MediaPlayerUIState.playerContainerYOffset.postValue(0.dp)
                MediaPlayerUIState.shouldApplyWindowInsets.postValue(true)
                MediaPlayerUIState.controlsOverlayHeight.postValue(1F)
                MediaPlayerUIState.progressSliderVerticalOffset.postValue(0.dp)
            }

            PlayerMode.PortraitMini -> {
                MediaPlayerUIState.playerContainerWidth.postValue(maxWidth)
                MediaPlayerUIState.playerContainerHeight.postValue(minHeight)
                MediaPlayerUIState.playerWidth.postValue(minWidth)
                MediaPlayerUIState.playerContainerYOffset.postValue(
                    (maxYOffset + WindowInsetsCompat.Type.systemBars().dp + WindowInsetsCompat.Type.ime().dp)
                )
                MediaPlayerUIState.shouldApplyWindowInsets.postValue(true)
                MediaPlayerUIState.controlsOverlayHeight.postValue(1F)
                MediaPlayerUIState.progressSliderVerticalOffset.postValue(0.dp)
            }

            PlayerMode.LandscapeFull -> {
                MediaPlayerUIState.playerContainerWidth.postValue(maxWidth)
                MediaPlayerUIState.playerContainerHeight.postValue(maxHeight)
                MediaPlayerUIState.playerWidth.postValue(maxWidth)
                MediaPlayerUIState.playerContainerYOffset.postValue(0.dp)
                MediaPlayerUIState.shouldApplyWindowInsets.postValue(false)
                MediaPlayerUIState.controlsOverlayHeight.postValue(0.75F)
                MediaPlayerUIState.progressSliderVerticalOffset.postValue((-35).dp)
            }

            PlayerMode.LandscapeMini -> {
                MediaPlayerUIState.playerContainerWidth.postValue(maxLandscapeMiniPlayerWidth)
                MediaPlayerUIState.playerContainerHeight.postValue(minHeight)
                MediaPlayerUIState.playerWidth.postValue(minWidth)
                MediaPlayerUIState.playerContainerYOffset.postValue(maxYOffset)
                MediaPlayerUIState.shouldApplyWindowInsets.postValue(true)
                MediaPlayerUIState.controlsOverlayHeight.postValue(1F)
                MediaPlayerUIState.progressSliderVerticalOffset.postValue(0.dp)
            }


            else -> {}
        }
    }

    Box(
        Modifier
            .fillMaxSize()
            .let { baseModifier ->
                var mod = baseModifier
                if (shouldApplyWindowInsets) {
                    mod = mod.then(Modifier.systemBarsPadding())
                    mod = mod.then(Modifier.navigationBarsPadding())
                }
                mod
            },
    ) {
        if (settingsDialogVisible) {
            SettingsDialog()
        }
        // PLAYER CONTAINER
        Box(
            Modifier
                .align(Alignment.BottomCenter)
                .offset(
                    y = animateDpAsState(
                        targetValue = currentYOffset,
                        animationSpec = LocalAnimationSpec.current
                    ).value
                )
                .animateContentSize()
                .height(
                    animateDpAsState(
                        targetValue = currentPlayerContainerHeight,
                        animationSpec = LocalAnimationSpec.current
                    ).value
                )
                .width(
                    animateDpAsState(
                        targetValue = currentPlayerContainerWidth,
                        animationSpec = LocalAnimationSpec.current
                    ).value
                )
                .background(MaterialTheme.colorScheme.background)
                .clickable(
                    indication = null,
                    interactionSource = remember { MutableInteractionSource() }
                ) {
                    updatePlayerMode(
                        configuration.orientation,
                        currentMode
                    )
                }
                .pointerInput(Unit) {
                    detectVerticalDragGestures(
                        onDragEnd = {
                            updatePlayerMode(
                                configuration.orientation,
                                currentMode
                            )
                        }
                    ) { change, dragAmount ->
                        change.consume()
                        val newHeight =
                            (currentPlayerContainerHeight - (dragAmount * 4F).dp).coerceIn(
                                minHeight,
                                maxHeight
                            )
                        MediaPlayerUIState.playerContainerHeight.postValue(newHeight)

                        // Adjust width proportionally if needed or keep it separate
                        val heightRatio = (newHeight - minHeight) / (maxHeight - minHeight)
                        MediaPlayerUIState.playerWidth.postValue(minWidth + (maxWidth - minWidth) * heightRatio)

                        // Adjust offset based on height
                        MediaPlayerUIState.playerContainerYOffset.postValue(maxYOffset * (1 - heightRatio))
                    }
                }
        ) {

            Box(Modifier.align(Alignment.TopStart)) {
                Column(
                    Modifier
                        .wrapContentHeight()
                ) {
                    Player()
                    ProgressSlider()
                }
            }

            Box(modifier = Modifier.align(Alignment.BottomCenter)){
                PortraitPlayerDetails()
            }

            Box(Modifier.align(Alignment.BottomEnd)) {
                MiniPlayerContentView(maxWidth, maxLandscapeMiniPlayerWidth, minHeight)
            }
        }
    }
}

@Composable
private fun PortraitPlayerDetails() {
    val playerContainerHeight by MediaPlayerUIState.playerContainerHeight.observeAsState(0.dp)
    val currentMode by MediaPlayerUIState.mode.observeAsState(PlayerMode.PortraitFull)
    AnimatedVisibility(
        visible = currentMode == PlayerMode.PortraitFull,
        enter = fadeIn(),
        exit = ExitTransition.None
    ) {
        Box(
            Modifier
                .fillMaxWidth()
                .height(
                    animateDpAsState(
                        targetValue = (playerContainerHeight - 1550.dp), // TODO: Should be computed
                        animationSpec = LocalAnimationSpec.current
                    ).value
                )
        ) {
            Column {
                Title()
            }
        }
    }
}

/**
 * Container holding MiniPlayer controls and Mini player details
 * */
@Composable
private fun MiniPlayerContentView(maxWidth: Dp, maxLandscapeMiniPlayerWidth: Dp, minHeight: Dp) {
    val currentMode by MediaPlayerUIState.mode.observeAsState()
    val currentPlayerWidth by MediaPlayerUIState.playerWidth.observeAsState(maxWidth)
    val configuration = LocalConfiguration.current
    AnimatedVisibility(
        visible = (currentMode == PlayerMode.PortraitMini || currentMode == PlayerMode.LandscapeMini),
        enter = slideInHorizontally(
            initialOffsetX = { fullWidth -> fullWidth },
            animationSpec = tween(durationMillis = 300)
        ) + fadeIn(animationSpec = tween(durationMillis = 300)),
        exit = slideOutHorizontally(
            targetOffsetX = { fullWidth -> fullWidth },
            animationSpec = tween(durationMillis = 300)
        ) + fadeOut(animationSpec = tween(durationMillis = 300))
    ) {
        Box(
            Modifier
                .animateContentSize()
                .width(
                    animateDpAsState(
                        targetValue =
                        if (currentMode == PlayerMode.PortraitMini)
                            (configuration.screenWidthDp.dp - currentPlayerWidth)
                        else (maxLandscapeMiniPlayerWidth - currentPlayerWidth),
                        animationSpec = LocalAnimationSpec.current
                    ).value
                )
                .height(
                    animateDpAsState(
                        targetValue = minHeight,
                        animationSpec = LocalAnimationSpec.current
                    ).value
                )
                .padding(horizontal = 4.dp),
            contentAlignment = Alignment.Center
        ) {
            Row(
                Modifier
                    .fillMaxSize(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Title()
                MiniPlayerControls()
            }
        }
    }
}

fun updatePlayerMode(orientation: Int, currentMode: PlayerMode) {
    if (orientation == Configuration.ORIENTATION_PORTRAIT) {
        when (currentMode) {
            PlayerMode.PortraitFull ->
                MediaPlayerUIState.mode.postValue(PlayerMode.PortraitMini)

            PlayerMode.PortraitMini ->
                MediaPlayerUIState.mode.postValue(PlayerMode.PortraitFull)

            else -> {}
        }
    } else {
        when (currentMode) {
            PlayerMode.LandscapeFull ->
                MediaPlayerUIState.mode.postValue(PlayerMode.LandscapeMini)

            PlayerMode.LandscapeMini ->
                MediaPlayerUIState.mode.postValue(PlayerMode.LandscapeFull)

            else -> {}
        }
    }
}

@Composable
private fun Title() {
    val mode by MediaPlayerUIState.mode.observeAsState()
    val isMinimized = (mode == PlayerMode.PortraitMini) or (mode == PlayerMode.LandscapeMini)
    Box(
        Modifier
            .layoutId("title")
    ) {
        val textStyle =
            if (isMinimized)
                typography(TextVariant.Heading5)
            else
                typography(TextVariant.Heading3)
        Text(
            text = "GrowthDay LA LIVE!",
            style = textStyle,
        )
    }
}

@Composable
private fun Player() {
    val controlsOverlayVisible by MediaPlayerUIState.controlsOverlayVisible.observeAsState(false)
    val currentMode by MediaPlayerUIState.mode.observeAsState(PlayerMode.PortraitFull)
    val currentPlayerWidth by MediaPlayerUIState.playerWidth.observeAsState(0.dp)
    val exoPlayer by MediaPlayerModel.exoPlayer.observeAsState()
    val isMinimized =
        (currentMode == PlayerMode.LandscapeMini || currentMode == PlayerMode.PortraitMini)
    Box(
        Modifier
            .animateContentSize()
            .width(
                animateDpAsState(
                    targetValue = currentPlayerWidth,
                    animationSpec = LocalAnimationSpec.current
                ).value
            )
            .aspectRatio(16f / 9f)
            .background(Color.Blue)
            .clickable(
                enabled = !isMinimized
            ) {
                MediaPlayerUIState.controlsOverlayVisible.postValue(!controlsOverlayVisible)
            }
    ) {
        AndroidView(
            factory = { ctx ->
                PlayerView(ctx).apply {
                    player = exoPlayer
                    useController = false
                    layoutParams = FrameLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT,
                        ViewGroup.LayoutParams.MATCH_PARENT,
                    )
                }
            }
        )

        if (controlsOverlayVisible && !isMinimized) {
            PlayerControlsOverlay()
        }

        DisposableEffect(Unit) {
            val listener =
                object : Player.Listener {
                    override fun onEvents(
                        player: Player,
                        events: Player.Events
                    ) { // TODO: Split these up into specific overrides?
                        super.onEvents(player, events)
                        MediaPlayerModel.isPlaying.postValue(player.isPlaying)
                        MediaPlayerModel.totalDuration.postValue(player.duration.coerceAtLeast(0L))
                        MediaPlayerModel.currentTime.postValue(
                            player.currentPosition.coerceAtLeast(
                                0L
                            )
                        )
                        MediaPlayerModel.bufferedPercentage.postValue(player.bufferedPercentage)
                    }
                }
            exoPlayer?.addListener(listener)
            onDispose {
                exoPlayer?.removeListener(listener)
            }
        }
    }
}
