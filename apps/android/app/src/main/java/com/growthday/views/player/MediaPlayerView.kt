package com.growthday.views.player

import android.annotation.SuppressLint
import android.app.Activity
import android.content.res.Configuration
import android.view.ViewGroup
import android.widget.FrameLayout
import androidx.activity.compose.BackHandler
import androidx.compose.animation.Crossfade
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.exponentialDecay
import androidx.compose.animation.core.spring
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.basicMarquee
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.AnchoredDraggableState
import androidx.compose.foundation.gestures.DraggableAnchors
import androidx.compose.foundation.gestures.Orientation
import androidx.compose.foundation.gestures.anchoredDraggable
import androidx.compose.foundation.gestures.animateTo
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.Icon
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.ArrowCircleDown
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.media3.ui.PlayerView
import coil.compose.SubcomposeAsyncImage
import coil.compose.SubcomposeAsyncImageContent
import com.amplifyframework.datastore.generated.model.EntityType
import com.growthday.R
import com.growthday.enums.PlayerMode
import com.growthday.extensions.getCustomMetadata
import com.growthday.extensions.hasResources
import com.growthday.extensions.isAudioOnly
import com.growthday.extensions.isLiveEvent
import com.growthday.extensions.isTextLesson
import com.growthday.models.SnackbarManager
import com.growthday.models.mediaPlayer.PlayerState
import com.growthday.models.mediaPlayer.rememberPlayerViewModel
import com.growthday.models.state.MediaPlayerUIState
import com.growthday.navigation.LocalAuthNavController
import com.growthday.navigation.Screen
import com.growthday.services.MediaPlayerService
import com.growthday.styles.TextVariant
import com.growthday.styles.dailyFireDarkOrange
import com.growthday.styles.dailyFirelightOrange
import com.growthday.styles.typography
import com.growthday.utils.AnimatedVisibilityByKeyboardState
import com.growthday.utils.HideNavigationBar
import com.growthday.utils.KeepScreenIdle
import com.growthday.utils.KeepScreenOn
import com.growthday.utils.handleLink
import dev.jeziellago.compose.markdowntext.MarkdownText
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlin.math.roundToInt

@SuppressLint("UnusedBoxWithConstraintsScope")
@OptIn(ExperimentalFoundationApi::class)
@Composable
fun MediaPlayerView(paddingValues: PaddingValues) {
    val context = LocalContext.current
    val playerModel = rememberPlayerViewModel()
    val playerState by playerModel.playerState.collectAsState()
    val currentMediaItem by playerModel.currentMediaItem.observeAsState(null)
    val isVisible by MediaPlayerUIState.isVisible.observeAsState(false)
    if (!isVisible) return
    val isPlaying by playerModel.isPlaying.observeAsState(false)
    val isBricked by MediaPlayerUIState.isBricked.observeAsState(false)
    val density = LocalDensity.current
    val configuration = LocalConfiguration.current
    val currentOrientation by MediaPlayerUIState.currentOrientation.observeAsState(Configuration.ORIENTATION_PORTRAIT)
    val playerMode by MediaPlayerUIState.mode.observeAsState(PlayerMode.FULL)
    var previousBottomPadding by remember { mutableStateOf(0f) }

    LaunchedEffect(configuration.orientation) {
        MediaPlayerUIState.currentOrientation.postValue(configuration.orientation)
    }

    // When the time of the last media player controls interaction changes,
    // start observe time since last tap - if it's been longer than CONTROLS_HIDE_DELAY,
    // hide the control overlay.
    LaunchedEffect(MediaPlayerUIState.lastControlInteractionTime) {
        while (true) {
            delay(100) // Check every 100ms
            if (System.currentTimeMillis() - MediaPlayerUIState.lastControlInteractionTime >= MediaPlayerUIState.CONTROLS_HIDE_DELAY) {
                MediaPlayerUIState.controlsOverlayVisible.postValue(false)
            }
        }
    }

    LaunchedEffect(playerState) {
        if (playerState == PlayerState.ERROR) {
            SnackbarManager.show(context.getString(R.string.playback_error_message))
        }
    }

    BoxWithConstraints(
        modifier = Modifier
            .fillMaxSize()
    ) {
        val settingsDialogVisible by MediaPlayerUIState.settingsDialogueVisible.observeAsState(
            false
        )
        if (settingsDialogVisible) {
            SettingsDialog()
        }

        val maxHeight = constraints.maxHeight
        val bottomPadding =
            with(density) { paddingValues.calculateBottomPadding().toPx() }
        val miniPlayerHeight = with(density) { MediaPlayerUIState.miniPlayerHeight.toPx() }
        val maxDragOffset = maxHeight.toFloat() - (bottomPadding + miniPlayerHeight)

        val draggableState = remember<AnchoredDraggableState<PlayerMode>> {
            AnchoredDraggableState(
                initialValue = playerMode,
                anchors = DraggableAnchors {
                    PlayerMode.FULL at 0f
                    PlayerMode.MINI at maxDragOffset
                },
                positionalThreshold = { distance: Float -> distance * 0.3f },
                velocityThreshold = { with(density) { 500.dp.toPx() } },
                snapAnimationSpec = spring(
                    dampingRatio = 0.8f,
                    stiffness = Spring.StiffnessLow
                ),
                decayAnimationSpec = exponentialDecay(frictionMultiplier = 0.8f)
            )
        }

        if (isPlaying) {
            KeepScreenOn()
        } else {
            KeepScreenIdle()
        }

        BackHandler(enabled = playerMode == PlayerMode.FULL) {
            MediaPlayerUIState.mode.postValue(PlayerMode.MINI)
        }

        // When bottom nav bar is hidden, the player's offset needs to be adjusted to account for it
        val dragProgress = 1f - (draggableState.offset / (draggableState.anchors.maxAnchor()))
        MediaPlayerUIState.dragProgress.postValue(dragProgress)

        LaunchedEffect(draggableState.currentValue) {
            MediaPlayerUIState.mode.value = (draggableState.currentValue)
        }

        LaunchedEffect(playerMode, bottomPadding) {
            if (previousBottomPadding != bottomPadding &&
                playerMode == PlayerMode.MINI &&
                draggableState.currentValue == PlayerMode.MINI
            ) {
                previousBottomPadding = bottomPadding
                val newAnchors = DraggableAnchors<PlayerMode> {
                    PlayerMode.FULL at 0f
                    PlayerMode.MINI at maxDragOffset
                }
                draggableState.updateAnchors(newAnchors, newTarget = playerMode)
                return@LaunchedEffect
            }

            if (playerMode != draggableState.currentValue && !draggableState.isAnimationRunning) {
                draggableState.animateTo(playerMode)
            }
        }

        val statusBarHeight = WindowInsets.statusBars.asPaddingValues().calculateTopPadding()

        val topPadding by animateDpAsState(
            targetValue = if (currentOrientation == Configuration.ORIENTATION_PORTRAIT) statusBarHeight * dragProgress else 0.dp,
            animationSpec = spring()
        )

        Column(
            modifier = Modifier
                .fillMaxSize()
                .offset { IntOffset(0, draggableState.offset.roundToInt()) }
                .background(color = MaterialTheme.colorScheme.background)
                .anchoredDraggable(
                    state = draggableState,
                    orientation = Orientation.Vertical,
                    enabled = !isBricked
                )
                .padding(top = topPadding.coerceAtLeast(0.dp))
                .imePadding()
        ) {
            Crossfade(
                targetState = dragProgress > 0.45f,
                label = "Player Layout Crossfade",
                modifier = Modifier.fillMaxSize(),
                animationSpec = spring(
                    dampingRatio = Spring.DampingRatioLowBouncy,
                    stiffness = Spring.StiffnessLow
                )
            ) { isFullPlayer ->
                if (!isFullPlayer && currentMediaItem != null) {
                    Box(modifier = Modifier.graphicsLayer {
                        alpha = (1f - dragProgress)
                    }) {
                        MiniPlayer()
                    }
                } else {
                    val navController = LocalAuthNavController.current
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Center,
                        modifier = Modifier
                            .fillMaxWidth()
                            .graphicsLayer {
                                alpha = dragProgress
                            }
                    ) {
                        if (currentMediaItem?.getCustomMetadata()?.entityType == EntityType.DAILYFIRE) {
                            DailyFirePlayer()
                        } else {
                            DefaultPlayer()
                        }
                        MediaActionsTabView { selectedPublicProfileId ->
                            MediaPlayerUIState.mode.postValue(PlayerMode.MINI)
                            navController.navigate("${Screen.PublicProfile.route}/$selectedPublicProfileId")
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun MiniPlayer() {
    val playerModel = rememberPlayerViewModel()
    val currentMediaItem by playerModel.currentMediaItem.observeAsState(null)
    val isPlaying by playerModel.isPlaying.observeAsState(false)
    val isTextLesson = currentMediaItem?.isTextLesson() == true
    val dragProgress by MediaPlayerUIState.portraitPlayerDragProgress.observeAsState(.45f)
    val isDailyFire = currentMediaItem?.getCustomMetadata()?.entityType == EntityType.DAILYFIRE

    @Composable
    fun DailyFireContent() {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier
                .padding(start = 16.dp)
                .fillMaxWidth(0.65F)
        ) {
            Text(
                text = "🔥",
                style = typography(TextVariant.Heading3),
            )
            Column {
                Text(
                    text = stringResource(R.string.daily_fire),
                    style = typography(TextVariant.Heading5)
                )
                MediaItemTitle(
                    textVariant = TextVariant.BodySmall,
                    color = MaterialTheme.colorScheme.onSurface
                )
            }
        }
    }

    @Composable
    fun DefaultContent() {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.heightIn(0.dp, 68.dp)
        ) {
            val configuration = LocalConfiguration.current
            val maxMarqueeWidth =
                if (configuration.orientation == Configuration.ORIENTATION_PORTRAIT) {
                    156.dp
                } else {
                    Dp.Unspecified
                }
            Box(
                modifier = Modifier
                    .heightIn(0.dp, 68.dp)
                    .aspectRatio(16f / 9f)
            ) {
                VideoPlayer()
            }
            Box(
                Modifier
                    .widthIn(min = 50.dp, max = maxMarqueeWidth)
                    .basicMarquee()
            ) {
                MediaItemTitle(
                    textVariant = TextVariant.Heading5
                )
            }
        }
    }

    @Composable
    fun Controls() {
        Row(verticalAlignment = Alignment.CenterVertically) {
            if (!isTextLesson) {
                val buttonSize = 24.dp
                if (isPlaying) {
                    PauseButton(
                        buttonSize = buttonSize,
                        canModify = false
                    )
                } else {
                    PlayButton(
                        buttonSize = buttonSize,
                        canModify = false
                    )
                }
            }
            CloseButton()
        }
    }

    Column(
        modifier = Modifier.clickable {
            MediaPlayerUIState.mode.postValue(PlayerMode.FULL)
        }
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier
                .fillMaxWidth()
                .padding(end = 8.dp)
                .height(68.dp)
                .graphicsLayer(alpha = 1f - dragProgress)
        ) {
            if (isDailyFire) {
                DailyFireContent()
            } else {
                DefaultContent()
            }
            Controls()
        }
        if (!isTextLesson) {
            PlaybackProgressIndicator(modifier = Modifier.height(2.dp))
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun DefaultPlayer() {
    val playerModel = rememberPlayerViewModel()
    val currentMediaItem by playerModel.currentMediaItem.observeAsState(null)
    val isLiveEvent = currentMediaItem?.isLiveEvent() == true
    val isTextLesson = currentMediaItem?.isTextLesson() == true
    val isMediaBricked by MediaPlayerUIState.isBricked.observeAsState(false)
    val currentOrientation by MediaPlayerUIState.currentOrientation.observeAsState(
        Configuration.ORIENTATION_PORTRAIT
    )
    val controlsOverlayVisible by MediaPlayerUIState.controlsOverlayVisible.observeAsState(
        false
    )

    if (currentOrientation == Configuration.ORIENTATION_LANDSCAPE) {
        HideNavigationBar(
            activity = LocalAuthNavController.current.context as Activity
        )
    }

    @Composable
    fun Player() {
        Box(
            modifier = Modifier
                .background(Color.Black)
                .clickable {
                    MediaPlayerUIState.controlsOverlayVisible.postValue(!controlsOverlayVisible)
                    MediaPlayerUIState.resetLastControlInteractionTime()
                }
                .then(
                    if (currentOrientation == Configuration.ORIENTATION_LANDSCAPE) {
                        Modifier.fillMaxSize()
                    } else {
                        Modifier.aspectRatio(16f / 9f)
                    }
                ),
            propagateMinConstraints = true
        ) {
            VideoPlayer()
            if (controlsOverlayVisible && !isTextLesson && !isMediaBricked) {
                PlayerControlsOverlay()
            }
            BrickedContentOverlay()
        }
    }

    @Composable
    fun TitleText() {
        Row(
            horizontalArrangement = Arrangement.Start,
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp)
        ) {
            MediaItemTitle(textVariant = TextVariant.Heading3)
        }
    }

    @Composable
    fun ResourcesButton(isShowingResources: MutableState<Boolean>) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.Start
        ) {
            Row(
                modifier = Modifier
                    .padding(vertical = 8.dp, horizontal = 12.dp)
                    .background(
                        color = MaterialTheme.colorScheme.surfaceVariant,
                        shape = RoundedCornerShape(50)
                    )
                    .padding(vertical = 8.dp, horizontal = 12.dp)
                    .clickable {
                        isShowingResources.value = !isShowingResources.value
                    },
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = stringResource(R.string.resources),
                    style = typography(TextVariant.ButtonSmall),
                    color = MaterialTheme.colorScheme.onBackground
                )
                Spacer(modifier = Modifier.width(4.dp))
                Icon(
                    imageVector = Icons.Outlined.ArrowCircleDown,
                    contentDescription = null,
                    tint = MaterialTheme.colorScheme.onBackground,
                    modifier = Modifier.size(20.dp)
                )
            }
        }
    }

    @Composable
    fun ContentDescription() {
        val scrollableState = rememberScrollState()
        var descriptionExpanded by remember { mutableStateOf(false) }
        val resources = currentMediaItem?.getCustomMetadata()?.resourceUrls
        val isShowingResources = rememberSaveable { mutableStateOf(false) }
        val scope = rememberCoroutineScope()
        val resourceState = rememberModalBottomSheetState(skipPartiallyExpanded = true)

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .heightIn(max = with(LocalDensity.current) { 160.dp.roundToPx() }.dp)
                .padding(horizontal = 16.dp)
                .verticalScroll(scrollableState)
        ) {
            MediaItemDescription(descriptionExpanded)
        }
        Spacer(modifier = Modifier.padding(2.dp))
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp)
        ) {
            MediaItemDescriptionButton(descriptionExpanded) { isExpanded ->
                descriptionExpanded = isExpanded
            }
        }

        if (currentMediaItem?.hasResources() == true) {
            ResourcesButton(isShowingResources)
        }

        if (isShowingResources.value) {
            ModalBottomSheet(
                containerColor = MaterialTheme.colorScheme.background,
                onDismissRequest = {
                    scope.launch {
                        resourceState.hide()
                        isShowingResources.value = false
                    }
                },
                sheetState = resourceState
            ) {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    ResourcesSheet(resources)
                }
            }
        }
    }

    Player()
    if (currentOrientation == Configuration.ORIENTATION_PORTRAIT) {
        if (!controlsOverlayVisible || isLiveEvent) {
            PlaybackProgressIndicator(modifier = Modifier.height(4.dp))
        }
        AnimatedVisibilityByKeyboardState {
            Column {
                Spacer(modifier = Modifier.padding(8.dp))
                TitleText()
                Spacer(modifier = Modifier.padding(2.dp))
                ContentDescription()
                Spacer(Modifier.padding(4.dp))
            }
        }
    }
}

@Composable
private fun DailyFirePlayer() {
    val currentOrientation by MediaPlayerUIState.currentOrientation.observeAsState(
        Configuration.ORIENTATION_PORTRAIT
    )

    @Composable
    fun PlayerSurface(content: @Composable () -> Unit) {
        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier
                .background(
                    brush = Brush.linearGradient(
                        colors = listOf(dailyFireDarkOrange, dailyFirelightOrange),
                        start = Offset(0f, 0f),
                        end = Offset.Infinite
                    )
                )
                .then(
                    if (currentOrientation == Configuration.ORIENTATION_LANDSCAPE) {
                        Modifier
                            .fillMaxSize()
                            .statusBarsPadding()
                    } else {
                        Modifier.aspectRatio(16f / 9f)
                    }
                )
        ) {
            Column(
                Modifier
                    .fillMaxSize(),
                verticalArrangement = Arrangement.SpaceBetween
            ) {
                content()
            }
        }
    }

    @Composable
    fun TitleAndDescription() {
        val playerModel = rememberPlayerViewModel()
        val context = LocalContext.current
        val navController = LocalAuthNavController.current
        val currentMediaItem by playerModel.currentMediaItem.observeAsState(null)
        val description = currentMediaItem?.mediaMetadata?.description.toString()
        val title = currentMediaItem?.mediaMetadata?.title.toString()
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.Center) {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(
                    text = title,
                    style = typography(TextVariant.Heading5),
                    color = MaterialTheme.colorScheme.background
                )
                MarkdownText(
                    markdown = description,
                    style = typography(TextVariant.BodySmall)
                        .copy(color = MaterialTheme.colorScheme.background),
                    onLinkClicked = { link ->
                        link.handleLink(context) { navController.navigate(it) }
                    }
                )
            }
        }
    }

    PlayerSurface {
        TopControls()
        TitleAndDescription()
        CenterControls()
        BottomControls()
    }
}

@Composable
private fun VideoPlayer() {
    val playerModel = rememberPlayerViewModel()
    val currentMediaItem by playerModel.currentMediaItem.observeAsState(null)
    val isCasting by MediaPlayerService.isCasting.observeAsState(false)
    val currentOrientation by MediaPlayerUIState.currentOrientation.observeAsState(Configuration.ORIENTATION_PORTRAIT)

    val isTextLesson = currentMediaItem?.isTextLesson()
    val isAudioOnly = currentMediaItem?.isAudioOnly()
    if (isTextLesson == true || isCasting || isAudioOnly == true) {
        if (currentMediaItem?.mediaMetadata?.artworkUri.toString().isNotEmpty()) {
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
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(180.dp)
                    .background(Color.Black),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = currentMediaItem?.mediaMetadata?.title.toString(),
                    color = Color.White,
                    maxLines = 3,
                    overflow = TextOverflow.Ellipsis,
                    textAlign = TextAlign.Center,
                )
            }
        }
    } else {
        Box(
            modifier = if (currentOrientation == Configuration.ORIENTATION_LANDSCAPE) {
                Modifier.fillMaxSize()
            } else {
                Modifier.aspectRatio(16f / 9f)
            }
        ) {
            AndroidView(
                factory = { ctx ->
                    PlayerView(ctx).apply {
                        player = MediaPlayerService.mediaSession?.player
                        useController = false
                        layoutParams = FrameLayout.LayoutParams(
                            ViewGroup.LayoutParams.MATCH_PARENT,
                            ViewGroup.LayoutParams.MATCH_PARENT,
                        )
                    }
                },
                update = {
                    it.player = MediaPlayerService.mediaSession?.player
                }
            )
        }
    }
}
