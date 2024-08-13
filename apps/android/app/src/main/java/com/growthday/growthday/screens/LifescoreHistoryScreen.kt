package com.growthday.growthday.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.AssistChip
import androidx.compose.material3.AssistChipDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.growthday.growthday.R
import com.growthday.growthday.extensions.getScorePercentages
import com.growthday.growthday.models.AssessmentPrompt
import com.growthday.growthday.models.Lifescore
import com.growthday.growthday.models.LifescoreTimeRange
import com.growthday.growthday.models.LifescoreType
import com.growthday.growthday.navigation.LocalLifescoreViewModel
import com.growthday.growthday.styles.Success
import com.growthday.growthday.views.LifescoreChart
import kotlin.math.round

@Composable
fun LifescoreHistoryScreen() {

    val viewModel = LocalLifescoreViewModel.current
    val lifescoreType by viewModel.lifescoreType.collectAsState()
    val lifescoreLoading by viewModel.lifescoreLoading.collectAsState()

    Box(
        modifier = Modifier.fillMaxSize()
    ) {
        Column(
            modifier = Modifier.fillMaxSize(),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            LifescoreTabs(
                selectedTab = lifescoreType,
                onClick = { lifescoreType ->
                    viewModel.setLifescoreType(lifescoreType)
                    viewModel.setLifescoreMetricFilter(AssessmentPrompt.ALL)
                    viewModel.setTimeRangeFilter(LifescoreTimeRange.THIRTY_DAYS)
                },
                modifier = Modifier
            )
            LifescoreMetricFilter()
            LifescoreChart(
                lifescoreLoading = lifescoreLoading,
                verticalAxisStep = 25f,
                modifierCallback = { lifescoreData ->
                    Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 12.dp)
                }
            )
            AverageScoreCard()
        }
    }
}

@Composable
fun LifescoreMetricFilter() {

    val viewModel = LocalLifescoreViewModel.current
    val lifescoreType by viewModel.lifescoreType.collectAsState()
    val lifescoreMetricFilter by viewModel.lifescoreMetricFilter.collectAsState()

    val filters = if (lifescoreType == LifescoreType.DAILY) {
        AssessmentPrompt.dailyFilters
    } else {
        AssessmentPrompt.wholeLifeFilters
    }

    Row(
        modifier = Modifier
            .padding(top = 12.dp)
            .horizontalScroll(rememberScrollState())
    ) {
        Spacer(modifier = Modifier.width(12.dp))

        filters.map { filter ->
            AssistChip(
                onClick = { viewModel.setLifescoreMetricFilter(filter) },
                label = { Text(filter.displayName) },
                colors = AssistChipDefaults.assistChipColors(
                    containerColor = if (lifescoreMetricFilter == filter) {
                        MaterialTheme.colorScheme.primary
                    } else {
                        MaterialTheme.colorScheme.surfaceVariant
                    },
                    labelColor = if (lifescoreMetricFilter == filter) {
                        MaterialTheme.colorScheme.onPrimary
                    } else {
                        MaterialTheme.colorScheme.onSurfaceVariant
                    }
                ),
                shape = RoundedCornerShape(5.dp),
                border = null
            )

            Spacer(modifier = Modifier.width(12.dp))
        }
    }
}

@Composable
fun AverageScoreCard() {
    val viewModel = LocalLifescoreViewModel.current
    val lifescoreType by viewModel.lifescoreType.collectAsState()
    val lifescoreMetricFilter by viewModel.lifescoreMetricFilter.collectAsState()
    val dailyLifescores by viewModel.dailyLifescores.collectAsState()
    val wholeLifeLifescores by viewModel.wholeLifeLifescores.collectAsState()

    val lifescores = if (lifescoreType == LifescoreType.DAILY) {
        dailyLifescores.map { Lifescore.Daily(it) }
    } else {
        wholeLifeLifescores.map { Lifescore.WholeLife(it) }
    }

    val lifescoresAverage = if (lifescoreType == LifescoreType.DAILY) {
        dailyLifescores.map { it.getScorePercentages()[lifescoreMetricFilter] ?: 0 }
    } else {
        wholeLifeLifescores.map { it.getScorePercentages()[lifescoreMetricFilter] ?: 0 }
    }.average().toInt()

    val percentChange = remember(lifescores, lifescoreMetricFilter) {
        if (lifescores.size < 2) {
            0
        } else {
            val mostRecentLifescoreMetricValue = lifescores[0].getScore(lifescoreMetricFilter)
            val previousLifescoreMetricValue = lifescores[1].getScore(lifescoreMetricFilter)

            val percentChange =
                round((mostRecentLifescoreMetricValue - previousLifescoreMetricValue) / previousLifescoreMetricValue.toFloat() * 100f)

            percentChange.toInt()
        }
    }

    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier
            .padding(top = 24.dp)
            .padding(12.dp)
            .clip(shape = RoundedCornerShape(10.dp))
            .background(MaterialTheme.colorScheme.surfaceVariant)
            .padding(12.dp)
    ) {
        Box(
            modifier = Modifier
                .weight(0.3f),
            contentAlignment = Alignment.Center,
        ) {
            Text(text = "$lifescoresAverage%", color = MaterialTheme.colorScheme.primary)
            CircularProgressIndicator(
                progress = { lifescoresAverage / 100f },
                modifier = Modifier.size(100.dp),
                trackColor = MaterialTheme.colorScheme.secondaryContainer
            )
        }

        if (lifescores.size != 1) {
            Column(
                modifier = Modifier
                    .weight(0.7f)
                    .padding(start = 12.dp),
            ) {
                Text("AVG SCORE", color = MaterialTheme.colorScheme.onSurfaceVariant)

                if (percentChange > 0) {
                    Text(
                        fontWeight = FontWeight.Bold,
                        text = stringResource(R.string.lifescores_improvement_percent_change_part_1)
                    )
                    Row {
                        Text(
                            fontWeight = FontWeight.Bold,
                            color = Success,
                            text = "+$percentChange%",
                        )
                        Text(
                            fontWeight = FontWeight.Bold,
                            text = stringResource(R.string.lifescores_percent_change_part_2),
                            modifier = Modifier.padding(start = 4.dp)
                        )
                    }
                }
                if (percentChange == 0) {
                    Text(
                        fontWeight = FontWeight.Bold,
                        text = stringResource(R.string.lifescores_no_improvement_percent_change)
                    )
                }
                if (percentChange < 0) {
                    Text(
                        fontWeight = FontWeight.Bold,
                        text = stringResource(R.string.lifescores_negative_improvement_percent_change_part_1)
                    )
                    Row {
                        Text(
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.error,
                            text = "$percentChange%",
                        )
                        Text(
                            fontWeight = FontWeight.Bold,
                            text = stringResource(R.string.lifescores_percent_change_part_2),
                            modifier = Modifier.padding(start = 4.dp)
                        )
                    }
                }
            }
        }
    }
}
