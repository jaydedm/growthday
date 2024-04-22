package com.growthday.growthday.views

import android.content.res.Configuration
import android.view.ViewGroup
import android.widget.FrameLayout
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.KeyboardArrowDown
import androidx.compose.material.icons.filled.KeyboardArrowUp
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.layoutId
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.constraintlayout.compose.ExperimentalMotionApi
import androidx.constraintlayout.compose.MotionLayout
import androidx.constraintlayout.compose.MotionScene
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.media3.ui.PlayerView
import com.growthday.growthday.R
import com.growthday.growthday.getActivity
import com.growthday.growthday.models.MediaPlayerModel
import com.growthday.growthday.styles.TextVariant
import com.growthday.growthday.styles.typography
import kotlinx.coroutines.launch

@OptIn(ExperimentalMotionApi::class)
@Composable
fun MediaPlayerView() {
    // TODO: Full Screen toggle in player controls
    // TODO: Should pop up over Search result list - smooth transition from search -> player
    // TODO: Detail view, use content Title and Description
    // TODO: ConstraintLayout vs MotionLayout
    // TODO: Refactor; potentially
    val context = LocalContext.current
    val isVisible = MediaPlayerModel.isVisible.observeAsState()
    val isMinimized = MediaPlayerModel.isMinimized.observeAsState()
    val minimizeTransitionProgress = remember { Animatable(0f) }
    val verticalOffset = remember { Animatable(0f) }
    val motionScene = remember {
        context.resources
            .openRawResource(R.raw.player_motion_scene)
            .readBytes()
            .decodeToString()
    }

    // Hides navigation and status bars when orientation is Landscape as player is visible
    val orientation = LocalConfiguration.current.orientation
    val activity = context.getActivity() ?: return
    LaunchedEffect(orientation) {
        if (
            orientation == Configuration.ORIENTATION_LANDSCAPE &&
            isVisible.value == true
        ) {
            activity.window.apply {
                WindowCompat.setDecorFitsSystemWindows(this, false)
                WindowCompat.getInsetsController(this, this.decorView).hide(
                    WindowInsetsCompat.Type.systemBars()
                )
            }
        }
    }

    // Handles transition from full-screen (portrait-orientation) player to MiniPlayer
    LaunchedEffect(isMinimized.value) {
        launch {
            val targetProgress = if (isMinimized.value == true) 1f else 0f
            minimizeTransitionProgress.animateTo(
                targetValue = targetProgress,
                animationSpec = tween(
                    durationMillis = 125,
                )
            )
        }

        launch {
            val targetOffset = if (isMinimized.value == true) 660f else 0f
            verticalOffset.animateTo(
                targetValue = targetOffset,
                animationSpec = tween(
                    durationMillis = 125,
                )
            )
        }
    }

    if (isVisible.value == true) {
        // TODO: If portrait, status bar background should be black
        if (LocalConfiguration.current.orientation == Configuration.ORIENTATION_PORTRAIT) {
            MotionLayout(
                motionScene = MotionScene(content = motionScene),
                modifier = Modifier
                    .fillMaxWidth()
                    .navigationBarsPadding()
                    .statusBarsPadding()
                    .offset(x = 0.dp, y = verticalOffset.value.dp),
                progress = minimizeTransitionProgress.value
            ) {
                PlayerViewContainer()
                AVPlayer()
                Title()
                DetailsView()
                MinimizeButton()
                CloseButton()
            }
        } else {
            Box(
                Modifier
                    .fillMaxWidth()
                    .background(color = Color.Black)
                    .clickable(enabled = false) {}, // TODO: HACK - Find a better way to make the box block interactions with composables behind it
                contentAlignment = Alignment.Center
            ) {
                AVPlayer()
            }
        }
    }
}

@Composable
fun PlayerViewContainer() {
    Box(
        Modifier
            .layoutId("container")
            .background(color = MaterialTheme.colorScheme.background)
            .fillMaxWidth()
            .clickable(enabled = false) {} // TODO: HACK - Find a better way to make the box block interactions with composables behind it
    )
}

@Composable
fun MinimizeButton() {
    val isMinimized = MediaPlayerModel.isMinimized.observeAsState()
    Box(
        Modifier
            .layoutId("minimizeButton"),
        contentAlignment = Alignment.Center
    ) {
        IconButton(
            onClick = { MediaPlayerModel.minimize() }) {
            val color = MaterialTheme.colorScheme.onBackground
            var icon = Icons.Filled.KeyboardArrowDown
            if (isMinimized.value == true) {
                icon = Icons.Filled.KeyboardArrowUp
            }
            Icon(
                modifier = Modifier.fillMaxWidth(),
                imageVector = icon,
                contentDescription = "Toggle Miniplayer",
                tint = color
            )
        }
    }
}

@Composable
fun CloseButton() {
    Box(
        Modifier
            .layoutId("closeButton"),
        contentAlignment = Alignment.Center
    ) {
        IconButton(onClick = { MediaPlayerModel.close() }) {
            val color = MaterialTheme.colorScheme.onBackground
            Icon(
                modifier = Modifier.fillMaxWidth(),
                imageVector = Icons.Filled.Close,
                contentDescription = "Close Player",
                tint = color
            )
        }
    }
}

@Composable
fun DetailsView() {
    Box(
        Modifier
            .layoutId("details")
            .fillMaxWidth()
            .fillMaxHeight(0.69f)
    )
}

@Composable
fun Title() {
    val isMinimized = MediaPlayerModel.isMinimized.observeAsState()
    Box(
        Modifier
            .layoutId("title")
    ) {
        val textStyle =
            if (isMinimized.value == true)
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
fun AVPlayer() {
    // TODO: No progress slider/seeking when miniplayer
    // TODO: Play button to the left of close button when mini player
    // TODO: Tap miniplayer to transition back to full-screen player view
    val exoPlayer = MediaPlayerModel.exoPlayer.observeAsState()
    AndroidView(
        modifier =
        Modifier
            .layoutId("player")
            .aspectRatio(16f / 9f),
        factory = { ctx ->
            PlayerView(ctx).apply {
                player = exoPlayer.value
                layoutParams = FrameLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.MATCH_PARENT,
                )
            }
        }
    )
}

/* TODO: USE THESE
* fun Activity.enableFullScreen(playerView: PlayerView) {
    WindowCompat.setDecorFitsSystemWindows(window, false)
    WindowInsetsControllerCompat(window, playerView).let { controller ->
        controller.hide(WindowInsetsCompat.Type.systemBars())
        controller.systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
    }
}

fun Activity.disableFullScreen(playerView: PlayerView) {
    WindowCompat.setDecorFitsSystemWindows(window, true)
    WindowInsetsControllerCompat(window, playerView).show(WindowInsetsCompat.Type.systemBars())
}
* */

