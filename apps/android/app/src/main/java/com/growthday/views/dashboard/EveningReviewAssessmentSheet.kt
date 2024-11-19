package com.growthday.views.dashboard

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.growthday.R
import com.growthday.navigation.LocalAuthNavController
import com.growthday.screens.LifescoreAssessmentScreen

@Composable
fun EveningReviewAssessmentSheet(
    growthLoopStep: GrowthLoopStep,
    onNextSheet: (GrowthLoopStep) -> Unit,
    onClose: () -> Unit
) {
    val navController = LocalAuthNavController.current
    Scaffold(
        topBar = {
            TopBar(onClose)
        }
    ) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(it)
                .padding(top = 16.dp)
                .padding(bottom = 16.dp)
        ) {
            LifescoreAssessmentScreen(
                growthLoopStepId = growthLoopStep.data.id,
                onScoreSubmitted = {
                    val updatedStep =
                        growthLoopStep.copy(type = GrowthLoopContentType.EVENING_REVIEW_JOURNAL)
                    onNextSheet(updatedStep)
                },
            )
        }
    }
}

@Composable
private fun TopBar(onBack: () -> Unit) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.Start
    ) {
        IconButton(
            onClick = { onBack() },
            modifier = Modifier.padding(horizontal = 4.dp),
            content = {
                Icon(
                    Icons.Default.Close,
                    stringResource(R.string.home_label),
                    tint = MaterialTheme.colorScheme.tertiary
                )
            }
        )
    }
}
