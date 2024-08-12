package com.growthday.growthday.screens

import androidx.compose.foundation.clickable
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.wrapContentHeight
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.livedata.observeAsState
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
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import coil.compose.SubcomposeAsyncImage
import coil.compose.SubcomposeAsyncImageContent
import com.amplifyframework.datastore.generated.model.Entity
import com.growthday.growthday.R
import com.growthday.growthday.extensions.ActionContext
import com.growthday.growthday.extensions.act
import com.growthday.growthday.extensions.getImageUrl
import com.growthday.growthday.models.DashboardScreenModel
import com.growthday.growthday.models.mediaPlayer.rememberPlayerViewModel
import com.growthday.growthday.services.analytics.AnalyticsService
import com.growthday.growthday.services.analytics.Click
import com.growthday.growthday.services.analytics.ElementType
import com.growthday.growthday.services.analytics.ElementVisible
import com.growthday.growthday.styles.Neutral100_Dark
import com.growthday.growthday.styles.Neutral200
import com.growthday.growthday.styles.Neutral300
import com.growthday.growthday.styles.Neutral50_Dark
import com.growthday.growthday.styles.TextVariant
import com.growthday.growthday.styles.typography
import com.growthday.growthday.utils.Identifiers
import com.growthday.growthday.views.player.DailyFirePlayer
import kotlinx.coroutines.launch

@Composable
fun DashboardScreen() {
    val dashboardModel: DashboardScreenModel = viewModel()
    val dailyFire by dashboardModel.dailyFire.observeAsState(null)
    val featuredVideo by dashboardModel.featuredVideo.observeAsState(null)
    Box(
        modifier = Modifier
            .fillMaxSize()
            .testTag(Identifiers.Screens.Dashboard.title),
        contentAlignment = Alignment.Center
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(16.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            dailyFire?.let { DailyFirePlayer(dailyFire = it) }
            Spacer(Modifier.padding(12.dp))
            featuredVideo?.let { FeaturedVideoCard(featuredVideo = it) }
        }
    }
}

@Composable
fun FeaturedVideoCard(featuredVideo: Entity) {
    val density = LocalDensity.current
    val context = LocalContext.current
    val playerModel = rememberPlayerViewModel()
    val scope = rememberCoroutineScope()
    val cornerRadius = with(density) { 12.dp.toPx() }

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

    featuredVideo.getImageUrl()?.let {

        LaunchedEffect(Unit) {
            AnalyticsService.track(
                ElementVisible(
                    elementId = Identifiers.Screens.Dashboard.featuredVideoCard,
                    type = ElementType.CARD,
                    name = featuredVideo.title
                )
            )
        }

        Card(
            colors = cardColors,
            modifier = Modifier
                .fillMaxWidth()
                .wrapContentHeight()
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
                    scope.launch {
                        featuredVideo.act(
                            ActionContext(
                                playerModel = playerModel,
                                appContext = context
                            )
                        )
                    }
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
                        .align(Alignment.Top)
                ) {
                    Text(
                        text = featuredVideo.title,
                        style = typography(textVariant = TextVariant.Heading5),
                        color = MaterialTheme.colorScheme.onSurface
                    )
                }
                Spacer(modifier = Modifier.padding(horizontal = 4.dp))
                Column(
                    modifier = Modifier
                        .weight(.4f)
                        .align(Alignment.CenterVertically)
                ) {
                    SubcomposeAsyncImage(
                        model = featuredVideo.getImageUrl(),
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
                }
            }
        }
    }
}
