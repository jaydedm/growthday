package com.growthday.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.toSize
import androidx.compose.ui.zIndex
import com.growthday.R
import com.growthday.models.LifescoreType
import com.growthday.models.LifescoresViewModel
import com.growthday.navigation.LocalLifescoreNavController
import com.growthday.navigation.LocalLifescoreViewModel
import com.growthday.services.Entitlement
import com.growthday.services.OfferPlacement
import com.growthday.views.GrowthCoinSnackbar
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
    val navController = LocalLifescoreNavController.current
    val viewModel = LocalLifescoreViewModel.current
    val lifescoreType by viewModel.lifescoreType.collectAsState()
    val lifescoreLoading by viewModel.lifescoreLoading.collectAsState()
    val dailyLifescores by viewModel.dailyLifescores.collectAsState()
    val wholeLifeLifescores by viewModel.wholeLifeLifescores.collectAsState()
    val lifescores = if (lifescoreType == LifescoreType.DAILY) {
        dailyLifescores
    } else {
        wholeLifeLifescores
    }
    val growthCoin by viewModel.growthCoin.collectAsState()

    val currentDate = LocalDate.now()
    val formatter = DateTimeFormatter.ofPattern("MMMM d, yyyy", Locale.ENGLISH)
    val formattedDate = currentDate.format(formatter)

    LaunchedEffect(Unit) {
        viewModel.getDailyLifescores(30)
        viewModel.getWholeLifeLifescores(30 * 6)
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
            }

            HorizontalDivider(color = MaterialTheme.colorScheme.primary)

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(MaterialTheme.colorScheme.surfaceVariant),
            ) {
                Text(
                    text = formattedDate, modifier = Modifier.padding(16.dp)
                )
            }
            Column(
                verticalArrangement = Arrangement.SpaceBetween,
                modifier = Modifier
                    .fillMaxHeight()
                    .verticalScroll(rememberScrollState())
            ) {
                Column {
                    if (lifescores.isEmpty() && !lifescoreLoading) {
                        FirstLifescoreTipSheet()
                    }
                    GrowthCoinSnackbar(
                        title = stringResource(R.string.lifescore_daily_whole_life_score_submitted),
                        coinCount = 1,
                        visible = growthCoin != null,
                        onDismiss = { viewModel.resetGrowthCoin() }
                    )

                    LifescoreCard()
                    LifescoreChart(
                        lifescoreLoading = lifescoreLoading,
                        modifierCallback = { lifescoreData ->
                            Modifier
                                .padding(horizontal = 24.dp)
                        }
                    )
                }

                Button(
                    modifier = Modifier
                        .padding(vertical = 24.dp)
                        .buttonDefault()
                        .fillMaxWidth(),
                    type = ButtonType.Primary,
                    locked = true,
                    placement = OfferPlacement.LIFESCORES,
                    onClick = { navController.navigate("lifescores_assessment") }) {
                    Text(stringResource(R.string.lifescores_take_assessment_button_text))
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
    PrimaryTabRow(
        selectedTab.value,
        modifier = modifier,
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
    val viewModel = LocalLifescoreViewModel.current
    val navController = LocalLifescoreNavController.current
    val (averagePercent, pastDaysStringId, scores) = getLifescoreCardData(viewModel)

    var parentSize by remember { mutableStateOf(Size.Zero) }

    val scoreText =
        "$scores " + if (scores != 1) stringResource(R.string.lifescore_plural_score)
        else stringResource(R.string.lifescore_singular_score)

    val modifier = if (scores > 0) {
        Modifier
            .padding(top = 24.dp)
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
                    progress = { averagePercent.toFloat() / 100 },
                    modifier = Modifier.size(100.dp),
                    trackColor = MaterialTheme.colorScheme.tertiary
                )
            }

            Column(
                modifier = Modifier
                    .weight(0.7f)
                    .padding(start = 12.dp),
            ) {
                Text(stringResource(pastDaysStringId), color = Color.Gray)
                Text(
                    fontWeight = FontWeight.Bold, text = scoreText
                )
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier
                        .clickable {
                            navController.navigate("lifescores_history")
                        }
                        .zIndex(1f)
                ) {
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
