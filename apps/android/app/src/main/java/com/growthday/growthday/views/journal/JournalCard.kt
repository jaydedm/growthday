package com.growthday.growthday.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.ElevatedCard
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.Journal
import com.growthday.growthday.models.formattedDate
import com.growthday.growthday.models.questions
import com.growthday.growthday.styles.DeepBlue
import com.growthday.growthday.ui.screens.LocalJournalNavController
import com.growthday.growthday.views.journal.JournalImageGrid
import com.growthday.growthday.views.journal.JournalTypeChip
import dev.jeziellago.compose.markdowntext.MarkdownText

@Composable
fun JournalCard(journal: Journal) {
    val navController = LocalJournalNavController.current



    ElevatedCard(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 8.dp)
            .clickable { navController.navigate("journal_detail/${journal.id}") }
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .background( MaterialTheme.colorScheme.background)
                .padding(horizontal = 16.dp, vertical = 16.dp)
        ) {
            // Display the formatted date
            Text(
                text = journal.formattedDate,
                style = MaterialTheme.typography.bodyMedium.copy(color = Color.Gray)
            )

            // Display the journal type chip
            JournalTypeChip(journalType = journal.journalType)

            // Display the journal responses
            journal.responses?.let { responses ->
                responses.forEachIndexed { index, response ->
                    if (!response.isNullOrEmpty() && index < journal.questions.size) {
                        JournalResponseItem(
                            question = journal.questions[index],
                            response = response,
                            hideEmpty = true,
                            onClick = { navController.navigate("journal_detail/${journal.id}") }
                        )
                    }
                }
            }

            // Display the journal images
            journal.images?.let { images ->
                JournalImageGrid(images)
            }

            Spacer(modifier = Modifier.height(16.dp))
        }
    }
}

@Composable
fun JournalResponseItem(question: String, response: String, hideEmpty: Boolean = false, onClick: (() -> Unit)? = null) {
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
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onBackground,
                maxLines = 4,
                modifier = Modifier.padding(bottom = 4.dp),
                linkColor = DeepBlue,
                onClick = onClick

            )
        }
    }
}
