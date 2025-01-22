package com.growthday.views.dashboard

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import com.growthday.models.Lifescore
import com.growthday.navigation.LocalAuthNavController
import com.growthday.navigation.LocalLifescoreViewModelProvider
import com.growthday.navigation.LocalSearchJournalViewModelProvider
import com.growthday.navigation.Screen
import com.growthday.screens.LifescoreMetricsPager
import com.growthday.screens.dashboardParentId
import com.growthday.services.analytics.AnalyticsService
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.LifescoreCalculator
import com.growthday.views.SkeletonView
import com.growthday.views.journal.JournalCard
import com.growthday.views.modifiers.Button
import com.growthday.views.modifiers.ButtonModifiers.buttonDefault
import com.growthday.views.modifiers.ButtonType
import kotlinx.coroutines.flow.map

@Composable
fun EveningReviewSheet(
    step: GrowthLoopStep,
    onClose: () -> Unit = {}
) {
    val searchJournalModel = LocalSearchJournalViewModelProvider.current
    AnalyticsService.screen("Evening Reflection")

    val journal by remember {
        searchJournalModel.journals.map {
            it.firstOrNull {
                it.parentId == dashboardParentId(step.data.id)
            }
        }
    }.collectAsState(null)

    Scaffold(
        topBar = {
            TopBar(onClose)
        }
    ) { padding ->
        Column(
            modifier = Modifier
                .padding(padding)
                .background(
                    MaterialTheme.colorScheme.background
                )
        ) {
            journal?.let {
                JournalCard(
                    journal = it,
                    showTypeChip = false,
                    growthLoopStepData = step
                )
            } ?: run {
                SkeletonView(
                    color = Color.Gray.copy(alpha = 0.2f),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(250.dp)
                        .padding(16.dp)
                        .clip(RoundedCornerShape(6.dp))
                )
            }
            DailyScores()
        }
    }
}

@Composable
private fun TopBar(onBackPress: () -> Unit) {
    val navController = LocalAuthNavController.current
    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween,
        modifier = Modifier
            .fillMaxWidth()
            .padding(end = 16.dp)
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
        ) {
            IconButton(onClick = onBackPress) {
                Icon(
                    imageVector = Icons.AutoMirrored.Default.ArrowBack,
                    contentDescription = "Back"
                )
            }
            Text(
                text = "Evening Review",
                style = typography(TextVariant.Heading3)
            )
        }
        Button(
            type = ButtonType.Ghost,
            onClick = {
                navController.navigate(
                    Screen.Journal.route
                )
            },
            modifier = Modifier.buttonDefault()
        ) {
            Text(
                text = "View All Entries",
            )
        }
    }
}

@Composable
private fun DailyScores() {
    val lifescoresViewModel = LocalLifescoreViewModelProvider.current

    // Convert DailyLifescore Appsync models to Lifescore.Daily
    val dailyLifescores = remember {
        lifescoresViewModel.dailyLifescores
            .map { scores ->
                scores.map { Lifescore.Daily(it) }
            }
    }.collectAsState(initial = emptyList())


    val mostRecentDailyLifeScore = remember(dailyLifescores.value) {
        dailyLifescores.value.maxByOrNull { it.dailyLifescore.createdAt }
    }

    mostRecentDailyLifeScore?.let {
        val secondMostRecentDailyLifeScore = remember(dailyLifescores.value) {
            dailyLifescores.value.filter { it != mostRecentDailyLifeScore }
                .maxByOrNull { it.dailyLifescore.createdAt }
        }

        val metrics = remember(mostRecentDailyLifeScore, secondMostRecentDailyLifeScore) {
            LifescoreCalculator.getMetrics(
                mostRecentDailyLifeScore,
                secondMostRecentDailyLifeScore
            )
        }
        Spacer(modifier = Modifier.padding(16.dp))
        Column(modifier = Modifier.padding(horizontal = 16.dp)) {
            Text(
                text = "Daily Scores",
                style = typography(TextVariant.Heading4)
            )
            LifescoreMetricsPager(
                metrics = metrics,
            )
        }
    }
}
