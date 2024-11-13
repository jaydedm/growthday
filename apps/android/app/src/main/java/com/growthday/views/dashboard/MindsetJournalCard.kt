package com.growthday.views.dashboard

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.navigation.NavHostController
import com.amplifyframework.datastore.generated.model.Journal
import com.growthday.R
import com.growthday.models.state.DashboardCardItemState
import com.growthday.models.state.GrowthLoopState
import com.growthday.models.state.getIndicatorStatusBy
import com.growthday.navigation.LocalAuthNavController
import com.growthday.navigation.LocalSearchJournalViewModelProvider
import com.growthday.navigation.Screen
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.formattedAsYYYYMMDD
import dev.jeziellago.compose.markdowntext.MarkdownText
import java.util.Date

@Composable
fun MindsetJournalCard(
    growthLoopState: GrowthLoopState.Data?,
    mindsetCardData: DashboardCardItemState.Data,
) {
    val searchJournalModel = LocalSearchJournalViewModelProvider.current
    val journalState = remember { mutableStateOf<Journal?>(null) }
    val response = remember { mutableStateOf<String?>(null) }
    val journals = searchJournalModel.journals.collectAsState()
    val navController = LocalAuthNavController.current
    val cardId = mindsetCardData.id
    val status = remember(growthLoopState) { growthLoopState?.getIndicatorStatusBy(cardId) }
    val growthLoopJournalId = "dashboard#${Date().formattedAsYYYYMMDD()}#${cardId}"
    val subtitleResId = if (status == StreakIndicatorStatus.COMPLETE) {
        R.string.off_to_a_great_start
    } else {
        R.string.fill_out_todays_prompt
    }

    LaunchedEffect(journals.value) {
        journals.value.firstOrNull {
            it.parentId == growthLoopJournalId
        }?.let { journal ->
            journal.responses?.let { responses ->
                response.value = responses.first()
                journalState.value = journal
            }
        }
    }

    DashboardCard(
        onClick = {
            handleClick(
                navController,
                mindsetCardData,
                journalState.value?.id ?: "",
                status ?: StreakIndicatorStatus.INCOMPLETE
            )
        },
        imageResId = R.drawable.journal,
        titleResId = R.string.todays_mindset,
        subtitleResId = subtitleResId,
    ) {
        response.value?.let {
            Spacer(modifier = Modifier.padding(top = 16.dp))
            MarkdownText(
                markdown = it,
                maxLines = 2,
                truncateOnTextOverflow = true,
                linkColor = MaterialTheme.colorScheme.onSecondary,
                style = typography(TextVariant.Caption).copy(textAlign = TextAlign.Center),
                modifier = Modifier
                    .background(Color.White.copy(alpha = 0.2f))
                    .fillMaxWidth()
                    .padding(vertical = 14.dp)
            )
        }
    }
}

private fun handleClick(
    navController: NavHostController,
    cardData: DashboardCardItemState.Data,
    journalId: String,
    growthLoopStepStatus: StreakIndicatorStatus,
) {
    if (growthLoopStepStatus == StreakIndicatorStatus.COMPLETE) {
        navController.navigate(
            Screen.JournalUpdate.createRoute(
                mapOf(
                    "journalId" to journalId,
                    "imageUrl" to cardData.image?.url,
                    "growthLoopStepId" to cardData.id
                )
            )
        )
    } else {
        navController.navigate(
            Screen.JournalCreate.createRoute(
                mapOf(
                    "growthLoopStepId" to cardData.id,
                    "isPromptSelected" to false,
                    "imageUrl" to cardData.image?.url
                )
            )
        )
    }
}
