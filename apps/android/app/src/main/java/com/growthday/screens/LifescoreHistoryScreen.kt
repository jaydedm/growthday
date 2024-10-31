package com.growthday.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.material3.AssistChip
import androidx.compose.material3.AssistChipDefaults
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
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
import androidx.compose.ui.draw.clip
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.growthday.R
import com.growthday.extensions.getScorePercentages
import com.growthday.models.AssessmentPrompt
import com.growthday.models.Lifescore
import com.growthday.models.LifescoreTimeRange
import com.growthday.models.LifescoreType
import com.growthday.models.SearchJournalModel
import com.growthday.navigation.LocalLifescoreViewModel
import com.growthday.styles.Success
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.ExpandableCard
import com.growthday.views.journal.CreateJournal
import com.growthday.views.lifescores.LifescoreChart
import java.time.ZonedDateTime
import java.time.format.DateTimeFormatter
import java.util.Locale
import kotlin.math.round

@Composable
fun LifescoreHistoryScreen(frequencyFromDeeplink: String? = null) {

    val viewModel = LocalLifescoreViewModel.current
    var lifescoreType = viewModel.lifescoreType.collectAsState()
    val dailyLifescores by viewModel.dailyLifescores.collectAsState()
    val wholeLifeLifescores by viewModel.wholeLifeLifescores.collectAsState()
    val lifescoreLoading by viewModel.lifescoreLoading.collectAsState()
    val lifescores = if (lifescoreType.value == LifescoreType.DAILY) {
        dailyLifescores.map { Lifescore.Daily(it) }
    } else {
        wholeLifeLifescores.map { Lifescore.WholeLife(it) }
    }

    LaunchedEffect(frequencyFromDeeplink) {
        if (frequencyFromDeeplink.isNullOrBlank()) return@LaunchedEffect
        viewModel.setLifescoreType(
            if (frequencyFromDeeplink == "daily") {
                LifescoreType.DAILY
            } else {
                LifescoreType.WHOLE_LIFE
            }
        )
    }

    Box(
        modifier = Modifier.fillMaxSize()
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState()),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            LifescoreTabs(
                selectedTab = lifescoreType.value,
                onClick = { lifescoreType ->
                    viewModel.setLifescoreType(lifescoreType)
                    viewModel.setLifescoreMetricFilter(AssessmentPrompt.ALL)
                    viewModel.setTimeRangeFilter(LifescoreTimeRange.THIRTY_DAYS)
                }
            )
            LifescoreMetricFilter()
            LifescoreChart(
                lifescoreLoading = lifescoreLoading,
                verticalAxisStep = 25.0,
                modifierCallback = { lifescoreData ->
                    Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 12.dp)
                }
            )
            AverageScoreCard()

            Text(
                text = stringResource(R.string.lifescore_history_activity_section),
                fontSize = 20.sp,
                fontWeight = FontWeight.Bold,
                modifier = Modifier
                    .align(Alignment.Start)
                    .padding(16.dp)
            )

            lifescores.mapIndexed { index, lifescore ->
                val previousLifescore = if (index != lifescores.size - 1) {
                    lifescores[index + 1]
                } else {
                    null
                }

                ExpandableCard(
                    CardHeader = {
                        LifescoreMetricCardHeader(lifescore)
                    },
                    CardContent = {
                        LifescoreMetricCardContent(lifescore, previousLifescore)
                    }
                )
            }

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
                Text(
                    stringResource(R.string.lifescore_history_average_score),
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )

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

@Composable
fun LifescoreMetricCard(
    metricPercentage: Int,
    metricLabel: String,
    metricPercentChange: Int?
) {
    Column(
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier
            .clip(RoundedCornerShape(10.dp))
            .background(MaterialTheme.colorScheme.surfaceVariant)
            .width(150.dp)
            .height(125.dp)
    ) {
        Column(
            verticalArrangement = Arrangement.Center,
            modifier = Modifier
                .padding(horizontal = 16.dp)
                .weight(1f)
        ) {
            Text(
                text = metricPercentage.toString(),
                fontWeight = FontWeight.SemiBold
            )
        }
        HorizontalDivider(Modifier)
        Column(
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier
                .padding(horizontal = 16.dp)
                .weight(1f)
        ) {
            Text(
                text = metricLabel,
                fontWeight = FontWeight.Bold,
                fontSize = 12.sp,
                softWrap = false
            )

            if (metricPercentChange != null) {
                val percentChangeString = if (metricPercentChange >= 0) {
                    "+$metricPercentChange%"
                } else {
                    "$metricPercentChange%"
                }

                Row {
                    Text(
                        text = percentChangeString,
                        color = if (metricPercentChange >= 0) {
                            Success
                        } else {
                            MaterialTheme.colorScheme.error
                        },
                        fontSize = 12.sp
                    )
                }
            }
        }
    }
}

@Composable
fun LifescoreMetricCardHeader(
    lifescore: Lifescore,
) {
    val viewModel = LocalLifescoreViewModel.current
    val lifescoreType by viewModel.lifescoreType.collectAsState()
    val lifescoreAveragePercentage = when (lifescore) {
        is Lifescore.Daily -> {
            lifescore.dailyLifescore.averageScorePercentage
        }

        is Lifescore.WholeLife -> {
            lifescore.wholeLifeLifescore.averageScorePercentage
        }
    }

    Row(
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            modifier = Modifier,
            contentAlignment = Alignment.Center,
        ) {
            Text(text = "$lifescoreAveragePercentage%", color = MaterialTheme.colorScheme.primary)
            CircularProgressIndicator(
                progress = { lifescoreAveragePercentage / 100f },
                modifier = Modifier.size(100.dp),
                trackColor = MaterialTheme.colorScheme.surfaceVariant
            )
        }

        Column(
            modifier = Modifier.padding(start = 16.dp)
        ) {

            val createdAt = when (lifescore) {
                is Lifescore.Daily -> {
                    lifescore.dailyLifescore.createdAt
                }

                is Lifescore.WholeLife -> {
                    lifescore.wholeLifeLifescore.createdAt
                }
            }

            Text(
                text = formatIsoDateString(createdAt.format()),
                style = typography(textVariant = TextVariant.BodySmall),
                color = MaterialTheme.colorScheme.tertiary
            )

            Text(
                text = lifescoreType.displayName,
                fontWeight = FontWeight.Bold,
            )
        }
    }
}

//
@Composable
fun LifescoreMetricCardContent(lifescore: Lifescore, previousLifescore: Lifescore?) {

    val viewModel: SearchJournalModel = viewModel()
    var expandJournalEditor by remember {
        mutableStateOf(false)
    }

    val previousScorePercentages = when (previousLifescore) {
        is Lifescore.Daily -> {
            previousLifescore.dailyLifescore.getScorePercentages()
        }

        is Lifescore.WholeLife -> {
            previousLifescore.wholeLifeLifescore.getScorePercentages()
        }

        else -> {
            emptyMap()
        }
    }

    val getPercentDifference =
        fun(prompt: AssessmentPrompt, percentages: Map<AssessmentPrompt, Int>): Int? {
            val metricScorePercentage = percentages[prompt]
            val previousMetricScorePercentage = previousScorePercentages[prompt]
            val percentDifference = if (
                previousLifescore != null &&
                metricScorePercentage != null &&
                previousMetricScorePercentage != null
            ) {
                round(((metricScorePercentage.toFloat() - previousMetricScorePercentage.toFloat()) / previousMetricScorePercentage) * 100f).toInt()
            } else {
                null
            }

            return percentDifference
        }

    val metrics = when (lifescore) {
        is Lifescore.Daily -> {
            val percentages = lifescore.dailyLifescore.getScorePercentages()

            AssessmentPrompt.dailyPrompts.map { prompt ->
                val metricLabel = prompt.displayName
                val metricScorePercentage = percentages[prompt]
                val percentDifference = getPercentDifference(prompt, percentages)

                listOf(metricLabel, metricScorePercentage, percentDifference)
            }
        }

        is Lifescore.WholeLife -> {
            val percentages = lifescore.wholeLifeLifescore.getScorePercentages()

            AssessmentPrompt.wholeLifePrompts.map { prompt ->
                val metricLabel = prompt.displayName
                val metricScorePercentage = percentages[prompt]
                val percentDifference = getPercentDifference(prompt, percentages)

                listOf(metricLabel, metricScorePercentage, percentDifference)
            }
        }
    }

    Column {
        Row(
            modifier = Modifier
                .horizontalScroll(rememberScrollState())
                .padding(vertical = 16.dp)
        ) {
            metrics.map { (metricLabel, metricScore, percentDifference) ->
                LifescoreMetricCard(
                    metricScore as Int,
                    metricLabel as String,
                    percentDifference as Int
                )
                Spacer(modifier = Modifier.width(12.dp))
            }
        }

        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier.fillMaxWidth()
        ) {

            Button(
                onClick = { expandJournalEditor = !expandJournalEditor },
                colors = ButtonDefaults.buttonColors(
                    containerColor = MaterialTheme.colorScheme.background,
                    contentColor = MaterialTheme.colorScheme.primary
                ),
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.primary),
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(8.dp)
            ) {
                Icon(
                    imageVector = Icons.Outlined.Edit,
                    contentDescription = stringResource(R.string.delete),
                    tint = MaterialTheme.colorScheme.primary,
                    modifier = Modifier
                        .size(24.dp)
                        .padding(end = 8.dp)
                )
                Text(
                    text = stringResource(R.string.lifescore_history_journal_button)
                )
            }
        }

        if (expandJournalEditor) {
            CreateJournal(
                viewModel = viewModel,
                modifier = Modifier.height(400.dp)
            )
        }
    }
}

fun formatIsoDateString(isoDateString: String): String {
    // Parse the ISO date string to a ZonedDateTime object
    val zonedDateTime = ZonedDateTime.parse(isoDateString)

    // Define the desired output format
    val outputFormatter = DateTimeFormatter.ofPattern("MMMM d, yyyy 'at' h:mm a", Locale.ENGLISH)

    // Format the ZonedDateTime object to the desired format
    return zonedDateTime.format(outputFormatter)
}
