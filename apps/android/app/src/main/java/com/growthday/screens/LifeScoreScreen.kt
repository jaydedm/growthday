package com.growthday.screens

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.ChevronRight
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.PrimaryTabRow
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Tab
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.zIndex
import androidx.navigation.NavHostController
import androidx.navigation.NavOptions
import com.growthday.R
import com.growthday.enums.Entitlement
import com.growthday.enums.OfferPlacement
import com.growthday.extensions.ActionContext
import com.growthday.extensions.act
import com.growthday.extensions.getImageUrl
import com.growthday.models.LifescoreType
import com.growthday.models.LifescoresViewModel
import com.growthday.models.mediaPlayer.rememberPlayerViewModel
import com.growthday.navigation.LocalAuthNavController
import com.growthday.navigation.LocalLifescoreViewModelProvider
import com.growthday.navigation.Screen
import com.growthday.services.analytics.AnalyticsService
import com.growthday.services.analytics.Click
import com.growthday.services.analytics.ElementType
import com.growthday.services.analytics.ElementVisible
import com.growthday.services.api.FetchStatus
import com.growthday.services.api.queries.Recommendation
import com.growthday.views.GrowthCoinSnackbar
import com.growthday.views.LocalPaywallProviderModel
import com.growthday.views.TopBar
import com.growthday.views.learn.EntityCard
import com.growthday.views.lifescores.FirstLifescoreTipSheet
import com.growthday.views.lifescores.LifescoreChart
import com.growthday.views.modifiers.Button
import com.growthday.views.modifiers.ButtonModifiers.buttonDefault
import com.growthday.views.modifiers.ButtonType
import java.time.LocalDate
import java.time.format.DateTimeFormatter
import java.util.Locale

@Composable
fun LifeScoreScreen() {
    val paywallProvider = LocalPaywallProviderModel.current
    val navController = LocalAuthNavController.current
    val viewModel = LocalLifescoreViewModelProvider.current
    val lifescoreType by viewModel.lifescoreType.collectAsState()
    val lifescoreLoading by viewModel.lifescoreLoading.collectAsState()
    val dailyLifescores by viewModel.dailyLifescores.collectAsState()
    val wholeLifeLifescores by viewModel.wholeLifeLifescores.collectAsState()
    val growthCoin by viewModel.growthCoin.collectAsState()
    val topPicks by viewModel.topPicks.observeAsState()
    val topPicksFetchStatus by viewModel.topPicksFetchStatus.observeAsState(FetchStatus.LOADING_DATA)

    val lifescores = if (lifescoreType == LifescoreType.DAILY) {
        dailyLifescores
    } else {
        wholeLifeLifescores
    }

    LaunchedEffect(Unit) {
        viewModel.fetchRecommendations()
    }

    BackHandler(true) { navigateBack(navController) }

    val currentDate = LocalDate.now()
    val formatter = DateTimeFormatter.ofPattern("MMMM d, yyyy", Locale.ENGLISH)
    val formattedDate = currentDate.format(formatter)

    LaunchedEffect(Unit) {
        viewModel.getDailyLifescores(30)
        viewModel.getWholeLifeLifescores(30 * 6)
    }

    Scaffold(
        topBar = {
            TopBar(
                titleResId = R.string.life_scores_label,
                onBackTap = { navigateBack(navController) }
            )
        }
    ) { paddingValues ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(paddingValues)
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(MaterialTheme.colorScheme.background)
            ) {
                LifescoreTabs(
                    lifescoreType,
                    { lifescoreType -> viewModel.setLifescoreType(lifescoreType) })
            }

            HorizontalDivider(color = MaterialTheme.colorScheme.primary)

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(MaterialTheme.colorScheme.surfaceVariant),
            ) {
                Text(
                    text = formattedDate,
                    modifier = Modifier.padding(horizontal = 16.dp, vertical = 10.dp)
                )
            }

            Box(modifier = Modifier.fillMaxSize()) {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.SpaceEvenly,
                    modifier = Modifier
                        .fillMaxHeight()
                        .verticalScroll(rememberScrollState())
                        .padding(bottom = 60.dp)
                ) {
                    if (lifescores.isEmpty() && !lifescoreLoading) {
                        FirstLifescoreTipSheet()
                    }

                    LifescoreCard()

                    LifescoreChart(
                        lifescoreLoading = lifescoreLoading,
                        modifierCallback = { _ ->
                            Modifier.padding(horizontal = 16.dp)
                        }
                    )

                    topPicks?.let { recommendations ->
                        Column(
                            modifier = Modifier
                                .padding(vertical = 16.dp)
                                .padding(start = 16.dp)
                                .fillMaxWidth()
                        ) {
                            if (recommendations.isNotEmpty()) {
                                RecommendedShelfHeader(title = stringResource(R.string.suggested_for_you))
                                Spacer(modifier = Modifier.height(12.dp))
                                when (topPicksFetchStatus) {
                                    FetchStatus.LOADING_DATA -> LoadingIndicator()
                                    FetchStatus.SUCCESS -> TopPicksShelf(recommendations = recommendations)
                                    else -> NoContentView()
                                }
                            }
                        }
                    }
                }

                Button(
                    modifier = Modifier
                        .padding(vertical = 0.dp)
                        .buttonDefault()
                        .fillMaxWidth()
                        .align(Alignment.BottomCenter),
                    type = ButtonType.Primary,
                    onClick = {
                        paywallProvider.showPaywallForLockedContent(
                            entitlements = listOf(
                                Entitlement.STARTER,
                                Entitlement.PRO,
                                Entitlement.MASTERY,
                                Entitlement.HIGH_PERFORMANCE_SYSTEM
                            ),
                            placement = OfferPlacement.LIFESCORES,
                            validEntitlementsClickHandler = {
                                navController.navigate(
                                    Screen.LifeScoresAssessment.createRoute(
                                        mapOf(
                                            "frequency" to lifescoreType.shortName
                                        )
                                    ),
                                )
                            },
                            onComplete = { hasPurchased ->
                                if (hasPurchased) {
                                    navController.navigate(
                                        Screen.LifeScoresAssessment.createRoute(
                                            mapOf(
                                                "frequency" to lifescoreType.shortName
                                            )
                                        ),
                                    )
                                }
                            }
                        )
                    }
                ) {
                    Text(stringResource(R.string.lifescores_take_assessment_button_text))
                }
            }

            GrowthCoinSnackbar(title = stringResource(R.string.lifescore_saved),
                coinCount = 1,
                visible = growthCoin != null,
                onDismiss = { viewModel.resetGrowthCoin() }
            )
        }
    }
}

private fun navigateBack(navController: NavHostController) {
    navController.navigate(
        route = Screen.YouStack.route,
        navOptions = NavOptions.Builder()
            .setPopUpTo(
                route = Screen.LifeScoreStack.route,
                inclusive = true
            )
            .build()
    )
}

@Composable
fun TopPicksShelf(recommendations: List<Recommendation>) {
    val context = LocalContext.current
    val playerModel = rememberPlayerViewModel()
    val paywallProvider = LocalPaywallProviderModel.current

    LazyRow {
        itemsIndexed(recommendations) { index, recommendation ->
            recommendation.item.getImageUrl()?.let { imageUrl ->
                Column(modifier = Modifier.padding(end = 14.dp)) {
                    Row(modifier = Modifier.height(180.dp)) {
                        LaunchedEffect(Unit) {
                            AnalyticsService.track(
                                ElementVisible(
                                    elementId = recommendation.item.id,
                                    type = ElementType.CARD,
                                    index = index,
                                    parentId = "recommendations-entity-carousel",
                                    name = recommendation.item.title,
                                    interactionSessionId = recommendation.recommendationId
                                )
                            )
                        }
                        EntityCard(
                            handleClick = {
                                AnalyticsService.track(
                                    Click(
                                        elementId = recommendation.item.id,
                                        type = ElementType.CARD,
                                        index = index,
                                        parentId = "recommendations-entity-carousel",
                                        name = recommendation.item.title,
                                    )
                                )
                                recommendation.item.act(
                                    ActionContext(
                                        appContext = context,
                                        playerModel = playerModel,
                                        paywallProvider = paywallProvider
                                    ),
                                    recommendationId = recommendation.recommendationId
                                )
                            },
                            imageUrl = imageUrl,
                            contentDescription = recommendation.item.description
                        )
                    }
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = recommendation.item.title,
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis
                    )
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun LifescoreTabs(
    selectedTab: LifescoreType,
    onClick: (lifescoreType: LifescoreType) -> Unit,
    modifier: Modifier = Modifier,
) {
    PrimaryTabRow(
        selectedTab.value,
        modifier = modifier.height(40.dp),
        divider = { HorizontalDivider(color = MaterialTheme.colorScheme.tertiary) },
        containerColor = MaterialTheme.colorScheme.background
    ) {
        Tab(text = { Text(stringResource(R.string.lifescores_daily_habits)) },
            selected = selectedTab == LifescoreType.DAILY,
            unselectedContentColor = MaterialTheme.colorScheme.onSurface,
            onClick = { onClick(LifescoreType.DAILY) })
        Tab(text = { Text(stringResource(R.string.lifescores_whole_life)) },
            selected = selectedTab == LifescoreType.WHOLE_LIFE,
            unselectedContentColor = MaterialTheme.colorScheme.onSurface,
            onClick = { onClick(LifescoreType.WHOLE_LIFE) })
    }
}

@Composable
fun LifescoreCard() {
    val viewModel = LocalLifescoreViewModelProvider.current
    val navController = LocalAuthNavController.current
    val (averagePercent, pastDaysStringId, scores) = getLifescoreCardData(viewModel)

    val scoreText = "$scores " + if (scores != 1) stringResource(R.string.lifescore_plural_score)
    else stringResource(R.string.lifescore_singular_score)

    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp),
        modifier = Modifier
            .fillMaxWidth()
            .padding(start = 16.dp)
    ) {
        Box(
            modifier = Modifier,
            contentAlignment = Alignment.Center,
        ) {
            Text(text = "${averagePercent}%")
            CircularProgressIndicator(
                progress = { averagePercent.toFloat() / 100 },
                modifier = Modifier.size(100.dp),
                trackColor = MaterialTheme.colorScheme.tertiary
            )
        }

        Column(
            modifier = Modifier.padding(start = 12.dp),
        ) {
            Text(stringResource(pastDaysStringId), color = Color.Gray)
            Text(
                fontWeight = FontWeight.Bold, text = scoreText
            )
            Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier
                .clickable {
                    navController.navigate(Screen.LifeScoresHistory.route)
                }
                .zIndex(1f)) {
                Text(
                    text = stringResource(R.string.lifescore_view_history),
                    modifier = Modifier.zIndex(1f)
                )
                Icon(
                    imageVector = Icons.Outlined.ChevronRight,
                    contentDescription = stringResource(R.string.lifescores_history_link_content_description),
                    tint = MaterialTheme.colorScheme.onSurface,
                )
            }
        }
    }
}

data class LifescoreCardData(
    val averagePercent: Int, val pastDaysStringId: Int, val scores: Int,
)

@Composable
fun getLifescoreCardData(viewModel: LifescoresViewModel): LifescoreCardData {
    val lifescoreType by viewModel.lifescoreType.collectAsState()
    val dailyLifescores by viewModel.dailyLifescores.collectAsState()
    val wholeLifeLifescores by viewModel.wholeLifeLifescores.collectAsState()

    val averagePercent = remember(dailyLifescores, wholeLifeLifescores, lifescoreType) {
        when {
            lifescoreType == LifescoreType.DAILY && dailyLifescores.isNotEmpty() -> dailyLifescores.first().averageScorePercentage

            lifescoreType == LifescoreType.WHOLE_LIFE && wholeLifeLifescores.isNotEmpty() -> wholeLifeLifescores.first().averageScorePercentage

            else -> 0
        }
    }

    val dailyLifescorePastDaysStringId = R.string.lifescores_daily_past_30_days
    val wholeLifeLifescorePastDaysStringId = R.string.lifescores_whole_life_past_30_days

    var pastDaysStringId: Int
    var scores: Int

    if (lifescoreType == LifescoreType.DAILY) {
        pastDaysStringId = dailyLifescorePastDaysStringId
        scores = dailyLifescores.size
    } else {
        pastDaysStringId = wholeLifeLifescorePastDaysStringId
        scores = wholeLifeLifescores.size
    }

    return LifescoreCardData(
        averagePercent, pastDaysStringId, scores
    )
}
