package com.growthday.growthday.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.PrimaryTabRow
import androidx.compose.material3.Tab
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.toSize
import com.growthday.growthday.R
import com.growthday.growthday.models.LifescoreType
import com.growthday.growthday.models.LifescoresViewModel
import com.growthday.growthday.navigation.LocalLifescoreNavController
import com.growthday.growthday.navigation.LocalLifescoreViewModel
import com.growthday.growthday.services.analytics.AnalyticsService
import com.growthday.growthday.services.analytics.Click
import com.growthday.growthday.services.analytics.ElementType
import com.growthday.growthday.utils.Identifiers
import com.growthday.growthday.views.LifescoreChart
import com.growthday.growthday.views.LifescoreDataPoint
import com.growthday.growthday.views.ShareButton
import com.growthday.growthday.views.modifiers.Button
import com.growthday.growthday.views.modifiers.ButtonModifiers.buttonDefault
import com.growthday.growthday.views.modifiers.ButtonType
import java.time.LocalDate
import java.time.format.DateTimeFormatter
import java.util.Locale

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun LifeScoreScreen() {
    val navController = LocalLifescoreNavController.current
    val viewModel = LocalLifescoreViewModel.current
    val dailyLifescores by viewModel.dailyLifescores.collectAsState()
    val wholeLifeLifescores by viewModel.wholeLifeLifescores.collectAsState()
    val lifescoreType by viewModel.lifescoreType.collectAsState()

    val currentDate = LocalDate.now()
    val formatter = DateTimeFormatter.ofPattern("MMMM d, yyyy", Locale.ENGLISH)
    val formattedDate = currentDate.format(formatter)

    val configuration = LocalConfiguration.current
    val screenWidth = configuration.screenWidthDp.dp

    val dataBoxHeight = when {
        screenWidth >= 400.dp -> 200.dp
        screenWidth >= 360.dp -> 55.dp
        else -> 100.dp
    }

    LaunchedEffect(Unit) {
        viewModel.getDailyLifescores()
        viewModel.getWholeLifeLifescores()
    }

    Box(
        modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .align(Alignment.TopStart)
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(MaterialTheme.colorScheme.background)
            ) {
                LifescoreTabs(
                    lifescoreType,
                    { lifescoreType -> viewModel.setLifescoreType(lifescoreType) },
                    Modifier.weight(1f)
                )

                ShareButton(url = stringResource(R.string.lifescores_share_url),
                    title = stringResource(R.string.lifescores_share_title),
                    color = MaterialTheme.colorScheme.primary,
                    onClick = {
                        AnalyticsService.track(
                            Click(
                                name = "Lifescores Share",
                                type = ElementType.BUTTON,
                                elementId = Identifiers.Screens.Lifescores.shareButton,
                            )
                        )
                    })
            }

            HorizontalDivider(color = MaterialTheme.colorScheme.primaryContainer)

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(dataBoxHeight)
                    .background(MaterialTheme.colorScheme.secondaryContainer),
            ) {
                Text(
                    text = formattedDate, modifier = Modifier.padding(16.dp)
                )
            }
            Box {
                Column(
                    modifier = Modifier
                ) {
                    LifescoreCard()
                    LifescoreChart(
                        lifescoreData = if (lifescoreType == LifescoreType.DAILY) {
                            dailyLifescores.map {
                                LifescoreDataPoint(
                                    createdAt = it.createdAt,
                                    scoreValue = it.averageScorePercentage
                                )
                            }
                        } else {
                            wholeLifeLifescores.map {
                                LifescoreDataPoint(
                                    createdAt = it.createdAt,
                                    scoreValue = it.averageScorePercentage
                                )
                            }
                        }
                    )

                    Button(modifier = Modifier
                        .padding(vertical = 24.dp)
                        .buttonDefault()
                        .fillMaxWidth(),
                        type = ButtonType.Primary,
                        onClick = { navController.navigate("lifescores_assessment") }) {
                        Text(stringResource(R.string.lifescores_take_assessment_button_text))
                    }
                }
            }
        }

    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun LifescoreTabs(
    selectedTab: LifescoreType, onClick: (lifescoreType: LifescoreType) -> Unit, modifier: Modifier
) {
    PrimaryTabRow(selectedTab.value, modifier = modifier, divider = {}) {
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
    val viewModel = LocalLifescoreViewModel.current
    val (averagePercent, pastDaysStringId, scores) = getLifescoreCardData(viewModel)

    var parentSize by remember { mutableStateOf(Size.Zero) }
    val progressSize = with(LocalDensity.current) { parentSize.width * 0.3f }.dp

    var scoreText =
        scores.toString() + " " + if (scores != 1) stringResource(R.string.lifescore_plural_score)
        else stringResource(R.string.lifescore_singular_score)

    val modifier = if (scores > 0) {
        Modifier
            .offset(x = 0.dp, y = 24.dp)
            .padding(horizontal = 24.dp)
    } else {
        Modifier.padding(24.dp)
    }

    Box(
        modifier = modifier
    ) {

        Row(
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(
                modifier = Modifier
                    .weight(0.3f)
                    .onGloballyPositioned { coordinates ->
                        parentSize = coordinates.size.toSize()
                    },
                contentAlignment = Alignment.Center,
            ) {
                Text(text = "${averagePercent}%")
                CircularProgressIndicator(
                    progress = { 0.9F },
                    modifier = Modifier.size(progressSize),
                    trackColor = MaterialTheme.colorScheme.secondaryContainer
                )
            }

            Column(
                modifier = Modifier
                    .weight(0.7f)
                    .padding(start = 12.dp),
            ) {
                Text(stringResource(pastDaysStringId))
                Text(
                    fontWeight = FontWeight.Bold, text = scoreText
                )
            }
        }

    }
}

data class LifescoreCardData(
    val averagePercent: Int,
    val pastDaysStringId: Int,
    val scores: Int
)

@Composable
fun getLifescoreCardData(viewModel: LifescoresViewModel): LifescoreCardData {
    val lifescoreType by viewModel.lifescoreType.collectAsState()
    val dailyLifescores by viewModel.dailyLifescores.collectAsState()
    val wholeLifeLifescores by viewModel.wholeLifeLifescores.collectAsState()

    val averagePercent = remember(dailyLifescores, wholeLifeLifescores, lifescoreType) {
        when {
            lifescoreType == LifescoreType.DAILY && dailyLifescores.isNotEmpty() ->
                dailyLifescores.first().averageScorePercentage

            lifescoreType == LifescoreType.WHOLE_LIFE && wholeLifeLifescores.isNotEmpty() ->
                wholeLifeLifescores.first().averageScorePercentage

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
        averagePercent,
        pastDaysStringId,
        scores
    )
}
