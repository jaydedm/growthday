package com.growthday.views.player

import SocialProofViewModel
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonColors
import androidx.compose.material3.CardColors
import androidx.compose.material3.ElevatedCard
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.EntityType
import com.growthday.R
import com.growthday.extensions.getCustomMetadata
import com.growthday.extensions.getImageUrl
import com.growthday.extensions.getMediaItems
import com.growthday.extensions.getShareUrl
import com.growthday.extensions.toHourMinSecString
import com.growthday.models.EntityLikesViewModel
import com.growthday.models.mediaPlayer.rememberPlayerViewModel
import com.growthday.services.analytics.AnalyticsService
import com.growthday.services.analytics.Click
import com.growthday.services.analytics.ElementType
import com.growthday.styles.TextVariant
import com.growthday.styles.dailyFireDarkOrange
import com.growthday.styles.dailyFirelightOrange
import com.growthday.styles.typography
import com.growthday.views.EntityLikesThemeVariant
import com.growthday.views.EntityLikesView
import com.growthday.views.ShareButton
import dev.jeziellago.compose.markdowntext.MarkdownText
import kotlinx.coroutines.launch

val LocalDailyFire = compositionLocalOf<Entity?> { error("No Daily Fire provided") }

@Composable
fun DailyFirePlayer(dailyFire: Entity) {
    val playerModel = rememberPlayerViewModel()
    val isPlaying by playerModel.isPlaying.observeAsState(false)
    val currentMediaItem by playerModel.currentMediaItem.observeAsState(null)
    val mediaItemDuration by playerModel.mediaItemDuration.observeAsState(0)
    val isVisible by MediaPlayerUIState.isVisible.observeAsState(false)
    val mediaItemType: EntityType? = currentMediaItem?.getCustomMetadata()?.entityType
    val showDashboardPlayer = !isVisible || mediaItemType != EntityType.DAILYFIRE
    val entityLikesViewModel: EntityLikesViewModel = viewModel()
    val socialProofViewModel: SocialProofViewModel = viewModel()
    val socialProof by socialProofViewModel.socialProof.collectAsState()

    LaunchedEffect(dailyFire.slugId) {
        socialProofViewModel.getOrCreate(dailyFire.slugId)
    }

    val colors = CardColors(
        MaterialTheme.colorScheme.secondary,
        MaterialTheme.colorScheme.background,
        MaterialTheme.colorScheme.primary,
        MaterialTheme.colorScheme.primary
    )


    CompositionLocalProvider(
        LocalDailyFire provides dailyFire
    ) {
        AnimatedVisibility(
            visible = showDashboardPlayer,
            enter = fadeIn(),
            exit = fadeOut()
        ) {
            ElevatedCard(
                modifier = Modifier
                    .fillMaxWidth(),
                colors = colors
            ) {
                Column {

                    // Title, Description & player expansion icon button
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween,
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(start = 14.dp)
                    ) {

                        Column(modifier = Modifier.padding(top = 14.dp)) {
                            Text(
                                text = stringResource(R.string.daily_fire),
                                style = typography(textVariant = TextVariant.Heading5),
                                color = MaterialTheme.colorScheme.onSecondary
                            )
                            Text(
                                text = dailyFire.title,
                                style = typography(textVariant = TextVariant.Body),
                                color = MaterialTheme.colorScheme.onSecondary
                            )
                        }
                        ExpandButton(mediaItemType = mediaItemType, isPlaying = isPlaying)
                    }

                    // Play button and Daily Fire Duration
                    Row(
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 14.dp, vertical = 10.dp)
                            .height(30.dp)
                    ) {
                        PlayPauseButton(mediaItemType, isPlaying)
                        DurationIndicator(mediaItemType, mediaItemDuration)
                    }

                    ProgressIndicator(mediaItemType)

                    // Like, Comment, and Share buttons
                    Row(
                        horizontalArrangement = Arrangement.SpaceAround,
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 14.dp, vertical = 8.dp)
                            .height(30.dp)
                    ) {
                        EntityLikesView(
                            socialProofViewModel,
                            entityLikesViewModel,
                            EntityLikesThemeVariant.White
                        )
                        CommentButton()
                        Row(
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            ShareButton(
                                color = MaterialTheme.colorScheme.onSecondary,
                                url = dailyFire.getShareUrl(),
                                title = stringResource(R.string.daily_fire_share_title),
                                image = dailyFire.getImageUrl(),
                                onClick = {
                                    AnalyticsService.track(
                                        Click(
                                            elementId = dailyFire.slugId,
                                            type = ElementType.BUTTON,
                                            name = "Share"
                                        )
                                    )
                                    socialProofViewModel.incrementShareCount()
                                }
                            )
                            socialProof?.let {
                                Text(
                                    text = socialProof?.sharesCount.toString(),
                                    color = MaterialTheme.colorScheme.onSecondary
                                )
                            }
                        }
                    }

                    HorizontalDivider(
                        color = MaterialTheme.colorScheme.background.copy(alpha = 0.5f),
                    )

                    Description(dailyFire.description)
                }
            }
        }
    }
}

@Composable
fun FullScreenDailyFirePlayer() {
    val playerModel = rememberPlayerViewModel()
    val currentMediaItem by playerModel.currentMediaItem.observeAsState(null)
    val description = currentMediaItem?.mediaMetadata?.description.toString()
    val title = currentMediaItem?.mediaMetadata?.title.toString()
    val currentMode by MediaPlayerUIState.mode.observeAsState(PlayerMode.PortraitFull)
    val isMinimized =
        (currentMode == PlayerMode.LandscapeMini || currentMode == PlayerMode.PortraitMini)
    val mode by MediaPlayerUIState.mode.observeAsState(PlayerMode.PortraitFull)


    if (!isMinimized) {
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
                .let {
                    var mod = it
                    if (mode == PlayerMode.PortraitFull) {
                        mod = mod.then(
                            Modifier.aspectRatio(16f / 9f)
                        )
                    }
                    mod
                }
        ) {
            Column(
                Modifier
                    .fillMaxSize(),
                verticalArrangement = Arrangement.SpaceBetween
            ) {
                TopControls()
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.Center) {
                    Column(
                        modifier = Modifier.padding(top = 20.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Text(
                            text = title,
                            style = typography(TextVariant.Heading5),
                            color = MaterialTheme.colorScheme.background
                        )
                        MarkdownText(
                            markdown = description,
                            style =
                            typography(TextVariant.BodySmall)
                                .copy(color = MaterialTheme.colorScheme.background),
                        )
                    }
                }
                CenterControls()
                BottomControls()
                currentMediaItem?.let {
                    Box {
                        PlaybackProgressIndicator(modifier = Modifier.height(4.dp))
                        ProgressSlider()
                    }
                }
            }
        }
    }
}

@Composable
private fun ExpandButton(mediaItemType: EntityType?, isPlaying: Boolean) {
    val scope = rememberCoroutineScope()
    val playerModel = rememberPlayerViewModel()
    val dailyFire = LocalDailyFire.current

    suspend fun expand() {
        if (mediaItemType == EntityType.DAILYFIRE && isPlaying) {
            MediaPlayerUIState.mode.value = PlayerMode.PortraitFull
            MediaPlayerUIState.isVisible.value = true
            return
        }
        if (mediaItemType != EntityType.DAILYFIRE) {
            MediaPlayerUIState.mode.value = PlayerMode.PortraitFull
            MediaPlayerUIState.isVisible.value = true
            dailyFire?.apply {
                getMediaItems().let {
                    playerModel.add(it)
                }
            }
            return
        }
    }

    IconButton(
        onClick = {
            scope.launch {
                expand()
            }
        }
    ) {
        Icon(
            painterResource(R.drawable.maximize),
            contentDescription = "Open Media Player",
            tint = MaterialTheme.colorScheme.onSecondary,
            modifier = Modifier
                .size(24.dp)
        )
    }
}

@Composable
private fun PlayPauseButton(mediaItemType: EntityType?, isPlaying: Boolean) {
    val playerModel = rememberPlayerViewModel()
    val dailyFire = LocalDailyFire.current
    val scope = rememberCoroutineScope()

    suspend fun handlePlayPause() {
        if (mediaItemType != EntityType.DAILYFIRE) {
            MediaPlayerUIState.reset()
            dailyFire?.apply {
                getMediaItems().let {
                    playerModel.add(it)
                }
            }
            return
        } else {
            playerModel.togglePlayPause()
        }
    }

    Button(
        onClick = { scope.launch { handlePlayPause() } },
        colors = getButtonColors(),
        contentPadding = PaddingValues(start = 0.dp, end = 0.dp),
    ) {
        if (!isPlaying || mediaItemType != EntityType.DAILYFIRE) {
            Icon(
                imageVector = Icons.Filled.PlayArrow,
                contentDescription = "Play Daily Fire"
            )

        } else {
            Icon(
                painterResource(id = R.drawable.pause_mini),
                contentDescription = "Pause Daily Fire"
            )
        }
    }
}

@Composable
private fun DurationIndicator(mediaItemType: EntityType?, mediaItemDuration: Long) {
    if (mediaItemType == EntityType.DAILYFIRE && mediaItemDuration > 0) {
        Row(
            horizontalArrangement = Arrangement.spacedBy(4.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(
                painter = painterResource(id = R.drawable.clock),
                tint = MaterialTheme.colorScheme.onSecondary,
                contentDescription = "Daily Fire Duration Icon",
                modifier = Modifier.size(16.dp)
            )
            Text(
                text = mediaItemDuration.toHourMinSecString(),
                style = typography(textVariant = TextVariant.BodySmall),
                color = MaterialTheme.colorScheme.onSecondary
            )
        }
    }
}

@Composable
private fun CommentButton() {
    Row(
        verticalAlignment = Alignment.CenterVertically
    ) {
        IconButton(onClick = { /*TODO*/ }) {
            Icon(
                painterResource(id = R.drawable.comment),
                contentDescription = "Comment on Daily Fire Icon",
                tint = MaterialTheme.colorScheme.onSecondary
            )
        }
        Text(text = "24", color = MaterialTheme.colorScheme.onSecondary)
    }
}

@Composable
fun Description(description: String) {
    Box(
        Modifier
            .fillMaxWidth()
            .background(
                brush = Brush.linearGradient(
                    colors = listOf(
                        dailyFireDarkOrange,
                        dailyFirelightOrange
                    ),
                    start = Offset(0f, 0f),
                    end = Offset.Infinite
                )
            ),
        contentAlignment = Alignment.Center,
    ) {
        MarkdownText(
            markdown = description,
            linkColor = MaterialTheme.colorScheme.onSecondary,
            modifier = Modifier
                .padding(top = 16.dp)
        )
    }
}

@Composable
private fun getButtonColors(): ButtonColors {
    return ButtonColors(
        containerColor = Color.Transparent,
        contentColor = MaterialTheme.colorScheme.onSecondary,
        disabledContainerColor = Color.Transparent,
        disabledContentColor = Color.Transparent
    )
}

@Composable
private fun ProgressIndicator(mediaItemType: EntityType?) {
    if (mediaItemType == EntityType.DAILYFIRE) {
        PlaybackProgressIndicator(
            Modifier
                .height(2.dp)
                .padding(horizontal = 14.dp)
        )
    } else {
        HorizontalDivider(modifier = Modifier.padding(horizontal = 14.dp))
    }
}
