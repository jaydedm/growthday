package com.growthday.views.dashboard

import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.relocation.BringIntoViewRequester
import androidx.compose.foundation.relocation.bringIntoViewRequester
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawWithCache
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.FilterQuality
import androidx.compose.ui.graphics.TileMode
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import coil.compose.SubcomposeAsyncImage
import coil.compose.SubcomposeAsyncImageContent
import com.amplifyframework.datastore.generated.model.Entity
import com.growthday.R
import com.growthday.enums.Entitlement
import com.growthday.enums.OfferPlacement
import com.growthday.extensions.ActionContext
import com.growthday.extensions.act
import com.growthday.extensions.getImageUrl
import com.growthday.models.mediaPlayer.rememberPlayerViewModel
import com.growthday.models.state.DashboardCardItemState
import com.growthday.models.state.GrowthLoopState
import com.growthday.models.state.getIndicatorStatusBy
import com.growthday.services.analytics.AnalyticsService
import com.growthday.services.analytics.Click
import com.growthday.services.analytics.ElementType
import com.growthday.services.analytics.ElementVisible
import com.growthday.styles.Neutral100_Dark
import com.growthday.styles.Neutral200
import com.growthday.styles.Neutral300
import com.growthday.styles.Neutral50_Dark
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.Identifiers
import com.growthday.views.LocalPaywallProviderModel
import com.growthday.views.SkeletonView
import kotlinx.coroutines.launch


@OptIn(ExperimentalFoundationApi::class)
@Composable
fun FeaturedVideoCard(
    cardState: DashboardCardItemState,
    growthLoopState: GrowthLoopState?,
    isScrollTarget: Boolean
) {
    val bringIntoViewRequester = remember { BringIntoViewRequester() }
    Row(
        modifier = Modifier
            .padding(horizontal = 16.dp)
            .bringIntoViewRequester(bringIntoViewRequester)
    ) {
        when (cardState) {
            is DashboardCardItemState.Data -> {

                LaunchedEffect(isScrollTarget) {
                    if (isScrollTarget) {
                        bringIntoViewRequester.bringIntoView()
                    }
                }

                val status = remember(growthLoopState) {
                    growthLoopState?.getIndicatorStatusBy(cardState.id)
                        ?: StreakIndicatorStatus.INCOMPLETE
                }

                cardState.entity?.let {
                    StreakIndicator(
                        dots = 10,
                        status = status
                    )
                    Spacer(modifier = Modifier.padding(horizontal = 4.dp))
                    FeaturedVideoCardContent(
                        featuredVideo = it,
                        autoplay = isScrollTarget
                    )
                }
            }

            is DashboardCardItemState.Loading -> {
                SkeletonView(
                    color = Color.Gray.copy(alpha = 0.4f),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(115.dp)
                        .clip(RoundedCornerShape(10.dp))
                )
            }

            else -> {}
        }
    }
}

@Composable
fun FeaturedVideoCardContent(featuredVideo: Entity, autoplay: Boolean = false) {
    val density = LocalDensity.current
    val context = LocalContext.current
    val playerModel = rememberPlayerViewModel()
    val scope = rememberCoroutineScope()
    val cornerRadius = with(density) { 12.dp.toPx() }
    val paywallProvider = LocalPaywallProviderModel.current

    val gradientColors =
        if (isSystemInDarkTheme())
            listOf(Neutral100_Dark, Neutral50_Dark)
        else
            listOf(Neutral300, Neutral200)

    val gradient = Brush.horizontalGradient(
        colors = gradientColors,
        startX = 0f,
        endX = Float.POSITIVE_INFINITY,
        tileMode = TileMode.Clamp
    )

    val cardColors = CardDefaults.cardColors().copy(
        containerColor = Color.Transparent,
        disabledContainerColor = Color.Transparent,
        disabledContentColor = Color.Transparent
    )

    fun playVideo() {
        scope.launch {
            featuredVideo.act(
                ActionContext(
                    playerModel = playerModel,
                    appContext = context,
                    paywallProvider = paywallProvider
                )
            )
        }
    }

    LaunchedEffect(Unit) {
        AnalyticsService.track(
            ElementVisible(
                elementId = Identifiers.Screens.Dashboard.featuredVideoCard,
                type = ElementType.CARD,
                name = featuredVideo.title
            )
        )
    }

    LaunchedEffect(autoplay) {
        if (autoplay) {
            featuredVideo.act(
                ActionContext(
                    playerModel = playerModel,
                    appContext = context,
                    paywallProvider = paywallProvider
                )
            )
        }
    }

    Card(
        colors = cardColors,
        modifier = Modifier
            .fillMaxWidth()
            .height(115.dp)
            .drawWithCache {
                onDrawBehind {
                    drawRoundRect(
                        brush = gradient,
                        cornerRadius = CornerRadius(cornerRadius, cornerRadius)
                    )
                }
            }
            .clickable {
                AnalyticsService.track(
                    Click(
                        elementId = Identifiers.Screens.Dashboard.featuredVideoCard,
                        type = ElementType.CARD,
                        name = featuredVideo.title
                    )
                )
                paywallProvider.showPaywallForLockedContent(
                    entitlements = listOf(
                        Entitlement.PRO,
                        Entitlement.MASTERY
                    ),
                    placement = OfferPlacement.MASTERY,
                    validEntitlementsClickHandler = { playVideo() },
                    onComplete = { hasPurchased ->
                        if (hasPurchased) {
                            playVideo()
                        }
                    }
                )
            }
    ) {
        Row(
            modifier = Modifier
                .padding(16.dp)
                .fillMaxWidth()
        ) {
            Column(
                modifier = Modifier
                    .weight(.6f)
                    .fillMaxHeight()
                    .align(Alignment.Top)
            ) {
                Text(
                    text = featuredVideo.title,
                    style = typography(textVariant = TextVariant.Heading6).copy(fontWeight = FontWeight.ExtraBold),
                    color = MaterialTheme.colorScheme.onSurface
                )
            }
            Spacer(modifier = Modifier.padding(horizontal = 4.dp))
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.Center,
                modifier = Modifier
                    .weight(.4f)
                    .fillMaxHeight()
            ) {
                featuredVideo.getImageUrl()?.let {
                    SubcomposeAsyncImage(
                        model = it,
                        contentDescription = stringResource(R.string.featured_video_thumbnail_image),
                        filterQuality = FilterQuality.High,
                    ) {
                        SubcomposeAsyncImageContent(
                            modifier = Modifier
                                .fillMaxWidth()
                                .aspectRatio(16f / 9f)
                                .clip(RoundedCornerShape(12.dp)),
                            contentScale = ContentScale.Fit,
                        )
                    }
                } ?: Box( // Add this else branch for the placeholder
                    modifier = Modifier
                        .fillMaxWidth()
                        .aspectRatio(16f / 9f)
                        .clip(RoundedCornerShape(12.dp))
                        .background(MaterialTheme.colorScheme.surfaceVariant),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = Icons.Rounded.PlayArrow,
                        contentDescription = null,
                        tint = MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.size(48.dp)
                    )
                }
            }
        }
    }
}
