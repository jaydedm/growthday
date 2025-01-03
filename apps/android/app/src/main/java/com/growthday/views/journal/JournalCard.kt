package com.growthday.views.journal

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ElevatedCard
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.Journal
import com.amplifyframework.datastore.generated.model.JournalType
import com.growthday.models.formattedDate
import com.growthday.models.questions
import com.growthday.navigation.LocalAuthNavController
import com.growthday.navigation.Screen
import com.growthday.styles.DeepBlue
import com.growthday.views.dashboard.GrowthLoopStep
import dev.jeziellago.compose.markdowntext.MarkdownText

@Composable
fun JournalCard(
    journal: Journal,
    showTypeChip: Boolean = true,
    growthLoopStepData: GrowthLoopStep? = null,
    isFromChallenge: Boolean = false,
    onJournalClick: ((String) -> Unit)? = null,
) {
    val configuration = LocalConfiguration.current
    val screenWidth = configuration.screenWidthDp.dp

    val controller = if (!isFromChallenge) {
        LocalAuthNavController.current
    } else {
        null
    }

    val padding = if (isFromChallenge) {
        Modifier.padding(end = 16.dp, bottom = 8.dp)
    } else {
        Modifier.padding(horizontal = 16.dp).padding(top = 16.dp)
    }

    val widthModifier = if (isFromChallenge) {
        Modifier.widthIn(max = screenWidth - (48.dp))
    } else {
        Modifier.fillMaxWidth()
    }

    Box(
        modifier = Modifier
            .then(widthModifier)
            .then(padding)
            .clickable {
                controller?.navigate("${Screen.JournalDetail.route}/${journal.id}") ?: run {
                    onJournalClick?.invoke(journal.id)
                }
            }
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .background(
                    color = MaterialTheme.colorScheme.background,
                    shape = RoundedCornerShape(8.dp)
                )
                .padding(horizontal = 16.dp, vertical = 16.dp)
        ) {
            // Display the formatted date
            Text(
                text = journal.formattedDate,
                style = MaterialTheme.typography.bodyMedium.copy(color = Color.Gray)
            )

            // Display the journal type chip
            if (!isFromChallenge && showTypeChip && journal.journalType != JournalType.CUSTOM) {
                JournalTypeChip(journalType = journal.journalType)
            }

            growthLoopStepData?.let {
                if (
                    it.data.customPrompt != null &&
                    !it.data.image?.url.isNullOrBlank()
                ) {
                    Spacer(modifier = Modifier.padding(vertical = 8.dp))
                    JournalImagePrompt(
                        label = it.data.customPrompt,
                        imageUrl = it.data.image?.url.orEmpty(),
                    )
                    Spacer(modifier = Modifier.padding(vertical = 8.dp))
                }
            }

            // Display the journal responses
            journal.responses?.let { responses ->
                responses.forEachIndexed { index, response ->
                    if (!response.isNullOrEmpty() && index < journal.questions.size) {
                        JournalResponseItem(
                            question = journal.questions[index],
                            response = response,
                            hideEmpty = true,
                            onClick = {
                                controller?.navigate("${Screen.JournalDetail.route}/${journal.id}")
                                    ?: run {
                                        onJournalClick?.invoke(journal.id)
                                    }
                            }
                        )
                    }
                }
            }

            // Display the journal images
            if (!isFromChallenge) {
                journal.images?.let { images ->
                    JournalImageGrid(images)
                }
            }

            Spacer(modifier = Modifier.height(16.dp))
        }
    }
}

@Composable
fun JournalResponseItem(
    question: String,
    response: String,
    hideEmpty: Boolean = false,
    onClick: (() -> Unit)? = null,
) {
    Column(
        modifier = Modifier.padding(vertical = 2.dp)
    ) {
        if (!hideEmpty || response.isNotEmpty()) {
            if (question.isNotEmpty()) {
                Text(
                    text = question,
                    style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.SemiBold),
                    color = MaterialTheme.colorScheme.onBackground,
                    modifier = Modifier.padding(bottom = 2.dp)
                )
            }
            MarkdownText(
                markdown = response,
                style = MaterialTheme.typography.bodyMedium.copy(
                    color = MaterialTheme.colorScheme.onBackground,
                ),
                maxLines = 4,
                modifier = Modifier.padding(bottom = 4.dp),
                linkColor = DeepBlue,
                onClick = onClick
            )
        }
    }
}
