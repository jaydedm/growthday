package com.growthday.views.player

import SocialProofViewModel
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material3.CardColors
import androidx.compose.material3.ElevatedCard
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.IconButtonColors
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.EntityType
import com.growthday.R
import com.growthday.enums.Entitlement
import com.growthday.enums.OfferPlacement
import com.growthday.enums.PlayerMode
import com.growthday.extensions.getCustomMetadata
import com.growthday.extensions.getImageUrl
import com.growthday.extensions.getMediaItems
import com.growthday.extensions.getShareUrl
import com.growthday.extensions.toHourMinSecString
import com.growthday.models.DailyFirePlayerModel
import com.growthday.models.EntityLikesViewModel
import com.growthday.models.mediaPlayer.rememberPlayerViewModel
import com.growthday.models.state.MediaPlayerUIState
import com.growthday.navigation.LocalAuthNavController
import com.growthday.services.RevenueCatService
import com.growthday.services.analytics.AnalyticsService
import com.growthday.services.analytics.Click
import com.growthday.services.analytics.ElementType
import com.growthday.styles.Neutral300
import com.growthday.styles.TextVariant
import com.growthday.styles.dailyFireDarkOrange
import com.growthday.styles.dailyFirelightOrange
import com.growthday.styles.typography
import com.growthday.utils.handleLink
import com.growthday.views.EntityLikesThemeVariant
import com.growthday.views.EntityLikesView
import com.growthday.views.LocalPaywallProviderModel
import com.growthday.views.ShareButton
import dev.jeziellago.compose.markdowntext.MarkdownText
import kotlinx.coroutines.launch

val LocalDailyFire = compositionLocalOf<Entity?> { error("No Daily Fire provided") }

@Composable
fun DailyFirePlayerCard(
    dailyFire: Entity,
    autoplay: Boolean = false,
    dailyFireModel: DailyFirePlayerModel = viewModel()
) {
    val playerModel = rememberPlayerViewModel()
    val isPlaying by playerModel.isPlaying.observeAsState(false)
    val hasAutoplayStarted by dailyFireModel.hasAutoplayStarted
    var shouldAutoplay by remember(autoplay, hasAutoplayStarted) {
        mutableStateOf(
            autoplay && !hasAutoplayStarted
        )
    }
    val currentMediaItem by playerModel.currentMediaItem.observeAsState(null)
    val mediaItemDuration by playerModel.mediaItemDuration.observeAsState(0)
    val mediaItemType: EntityType? = currentMediaItem?.getCustomMetadata()?.entityType
    val entityLikesViewModel: EntityLikesViewModel = viewModel()
    val socialProofViewModel: SocialProofViewModel = viewModel()
    val socialProof by socialProofViewModel.socialProof.collectAsState()

    LaunchedEffect(dailyFire.id) {
        socialProofViewModel.getOrCreate(dailyFire.id)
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
        ElevatedCard(
            modifier = Modifier
                .fillMaxWidth(),
            colors = colors
        ) {
            Column {
                Column(
                    modifier = Modifier
                        .padding(top = 16.dp, start = 14.dp)
                        .fillMaxWidth()
                ) {
                    Text(
                        text = stringResource(R.string.daily_fire),
                        style = typography(textVariant = TextVariant.Heading6),
                        color = MaterialTheme.colorScheme.onSecondary
                    )
                    Spacer(modifier = Modifier.padding(1.dp))
                    Text(
                        text = dailyFire.title,
                        style = typography(textVariant = TextVariant.Caption),
                        color = MaterialTheme.colorScheme.onSecondary
                    )
                }

                // Play button and Daily Fire Duration
                Row(
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(8.dp)
                ) {
                    PlayPauseButton(
                        mediaItemType,
                        isPlaying,
                        dailyFire,
                        shouldAutoplay,
                        stopAutoplay = { dailyFireModel.setHasAutoplayStarted() })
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
                        .height(25.dp)
                ) {
                    EntityLikesView(
                        socialProofViewModel,
                        entityLikesViewModel,
                        EntityLikesThemeVariant.White
                    )
                    CommentButton(
                        mediaItemType = mediaItemType,
                        commentCount = socialProof?.commentsCount ?: 0
                    )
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
                                        elementId = dailyFire.id,
                                        type = ElementType.BUTTON,
                                        name = "Share"
                                    )
                                )
                                socialProofViewModel.incrementShareCount()
                            },
                            modifier = Modifier.size(20.dp)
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

                CallToAction(dailyFire.description)
            }
        }
    }
}

@Composable
private fun PlayPauseButton(
    currentMediaItemType: EntityType?,
    isPlaying: Boolean,
    dailyFire: Entity,
    autoplay: Boolean = false,
    stopAutoplay: () -> Unit = {},
) {
    val playerModel = rememberPlayerViewModel()
    val paywallProvider = LocalPaywallProviderModel.current
    val scope = rememberCoroutineScope()
    val requiredEntitlements =
        dailyFire.requiredEntitlements.mapNotNull { Entitlement.fromValue(it) }

    suspend fun handlePlayPause() {
        if (currentMediaItemType != EntityType.DAILYFIRE) {
            MediaPlayerUIState.reset()
            dailyFire.apply {
                playerModel.recordRecentlyPlayed(this)
                getMediaItems(
                    recommendationId = null
                ).let {
                    playerModel.initialize()
                    playerModel.add(it)
                }
            }
            MediaPlayerUIState.mode.postValue(PlayerMode.MINI)
            MediaPlayerUIState.isVisible.postValue(true)
            return
        } else {
            playerModel.togglePlayPause()
        }
    }

    LaunchedEffect(autoplay) {
        if (autoplay && (requiredEntitlements.isEmpty() || RevenueCatService.hasValidEntitlement(
                requiredEntitlements
            ))
        ) {
            handlePlayPause()
            stopAutoplay()
        }
    }

    IconButton(
        onClick = {
            paywallProvider.showPaywallForLockedContent(
                entitlements = requiredEntitlements,
                placement = OfferPlacement.MASTERY,
                validEntitlementsClickHandler = { scope.launch { handlePlayPause() } },
                onComplete = { hasPurchased ->
                    if (hasPurchased) {
                        scope.launch { handlePlayPause() }
                    }
                }
            )
        },
        colors = getButtonColors(),
        modifier = Modifier.size(24.dp),
    ) {
        if (!isPlaying || currentMediaItemType != EntityType.DAILYFIRE) {
            Icon(
                imageVector = Icons.Rounded.PlayArrow,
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
private fun CommentButton(mediaItemType: EntityType?, commentCount: Int) {
    val scope = rememberCoroutineScope()
    val paywallProvider = LocalPaywallProviderModel.current
    val playerModel = rememberPlayerViewModel()
    val dailyFire = LocalDailyFire.current

    suspend fun expand() {
        MediaPlayerUIState.mode.value = PlayerMode.FULL
        MediaPlayerUIState.isVisible.value = true
        if (mediaItemType != EntityType.DAILYFIRE) {
            dailyFire?.apply {
                getMediaItems(recommendationId = null).let {
                    playerModel.initialize()
                    playerModel.add(it)
                }
            }
            return
        }
    }

    Row(
        verticalAlignment = Alignment.CenterVertically,
    ) {
        IconButton(onClick = {
            scope.launch {
                paywallProvider.showPaywallForLockedContent(
                    placement = OfferPlacement.MASTERY,
                    validEntitlementsClickHandler = { scope.launch { expand() } },
                    onComplete = { hasPurchased ->
                        if (hasPurchased) {
                            scope.launch { expand() }
                        }
                    }
                )
            }
        }) {
            Icon(
                painterResource(id = R.drawable.comment),
                contentDescription = "Comment on Daily Fire Icon",
                tint = MaterialTheme.colorScheme.onSecondary,
                modifier = Modifier.size(20.dp)
            )
        }
        Text(
            text = commentCount.toString(),
            color = MaterialTheme.colorScheme.onSecondary,
            style = typography(TextVariant.Caption)
        )
    }
}

@Composable
private fun CallToAction(description: String) {
    val navController = LocalAuthNavController.current
    val context = LocalContext.current
    Row(
        horizontalArrangement = Arrangement.Center,
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier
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
    ) {
        MarkdownText(
            markdown = description,
            linkColor = MaterialTheme.colorScheme.onSecondary,
            style = typography(TextVariant.Caption).copy(textAlign = TextAlign.Center),
            onLinkClicked = { link ->
                link.handleLink(context) {
                    navController.navigate(it)
                }
            },
            modifier = Modifier
                .background(Color.White.copy(alpha = 0.2f))
                .fillMaxWidth()
                .padding(vertical = 14.dp)
        )
    }
}

@Composable
private fun getButtonColors(): IconButtonColors {
    return IconButtonColors(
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
            color = dailyFirelightOrange,
            modifier = Modifier
                .height(2.dp)
                .padding(horizontal = 14.dp)
        )
    } else {
        HorizontalDivider(
            modifier = Modifier.padding(horizontal = 14.dp),
            color = Neutral300
        )
    }
}
