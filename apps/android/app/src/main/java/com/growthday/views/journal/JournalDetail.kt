package com.growthday.views.journal

import ToolBar
import android.annotation.SuppressLint
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Share
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.navigation.NavController
import com.amplifyframework.datastore.generated.model.Journal
import com.amplifyframework.datastore.generated.model.JournalImage
import com.amplifyframework.datastore.generated.model.JournalType
import com.growthday.R
import com.growthday.models.SearchJournalModel
import com.growthday.models.allowedImageCount
import com.growthday.models.formattedDate
import com.growthday.models.questions
import com.growthday.navigation.LocalSearchJournalViewModelProvider
import com.growthday.navigation.Screen
import com.growthday.services.datastore.createJournalKey
import com.growthday.services.datastore.readFromJournalDataStore
import com.growthday.styles.DeepBlue
import com.growthday.utils.ShareUrls
import com.growthday.views.ShareContent
import dev.jeziellago.compose.markdowntext.MarkdownText


@SuppressLint("UnusedMaterial3ScaffoldPaddingParameter")
@Composable
fun JournalDetail(
    journalId: String,
    isFromChallenge: Boolean = false,
    navController: NavController,
) {
    val viewModel: SearchJournalModel = LocalSearchJournalViewModelProvider.current
    val journal = viewModel.journals.value.find { it.id == journalId } ?: return
    val editedResponses =
        remember { mutableStateListOf(*journal.responses?.toTypedArray() ?: arrayOf()) }
    val context = LocalContext.current

    val localStorageKey = createJournalKey(journal.id)

    var isDraft by remember { mutableStateOf(false) }

    LaunchedEffect(Unit) {
        val unsavedChanges =
            readFromJournalDataStore(context, localStorageKey, Array<String>::class.java)?.toList()
        isDraft = unsavedChanges != null && unsavedChanges != journal.responses?.toList()
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
    ) {
        ToolBar(
            title = journal.formattedDate,
            isVisible = true,
            onBackClick = { navController.popBackStack() },
            actions = {
                IconButton(onClick = {
                    ShareContent(context, ShareUrls.JOURNAL, "Journal", null)
                }) {
                    Icon(
                        imageVector = Icons.Default.Share,
                        contentDescription = stringResource(R.string.share)
                    )
                }
                JournalActionButton(journal, viewModel, isFromChallenge)
            },
        )
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(16.dp)
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 8.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                if (journal.journalType != JournalType.CUSTOM) {
                    JournalTypeChip(journalType = journal.journalType)
                }
                Spacer(modifier = Modifier.weight(1f))
                if (isDraft && !isFromChallenge) {
                    Row(
                        modifier = Modifier
                            .padding(horizontal = 8.dp)
                            .clickable {
                                navController.navigate(
                                    Screen.JournalUpdate.createRoute(
                                        mapOf(
                                            "journalId" to journal.id
                                        )
                                    )
                                )
                            },
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(
                            imageVector = Icons.Outlined.Edit,
                            contentDescription = stringResource(R.string.draft),
                            modifier = Modifier.size(14.dp)
                        )
                        Spacer(modifier = Modifier.width(2.dp))
                        Text(
                            text = stringResource(R.string.draft),
                            style = MaterialTheme.typography.bodyMedium,
                        )
                    }

                }
            }

            LazyColumn(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth()
            ) {
                itemsIndexed(editedResponses) { index, response ->
                    if (response.isNotEmpty()) {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 2.dp)
                        ) {
                            if (index < journal.questions.size) {
                                Text(
                                    text = journal.questions[index],
                                    style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.Bold),
                                    modifier = Modifier.padding(bottom = 2.dp)
                                )
                            }
                            MarkdownText(
                                markdown = response,
                                style = MaterialTheme.typography.bodyMedium,
                                modifier = Modifier.padding(bottom = 4.dp),
                                linkColor = DeepBlue,
                            )
                        }
                    }
                }
                item {
                    DetailedJournalImageGrid(
                        journalImages = journal.images ?: emptyList(),
                        journal = journal,
                        editedResponses = editedResponses,
                        viewModel = viewModel
                    )
                }
            }
            Spacer(modifier = Modifier.height(16.dp))
        }
    }
}

@Composable
fun DetailedJournalImageGrid(
    journalImages: List<JournalImage>,
    journal: Journal,
    editedResponses: List<String>,
    viewModel: SearchJournalModel,
) {
    JournalImageGrid(
        images = journalImages,
        enableFullScreen = true,
        onDelete = { image ->
            val updatedImages = journal.images?.toMutableList()?.apply {
                removeIf { it.s3Key == image.url }
            } ?: mutableListOf()
            updateJournal(
                journal.copyOfBuilder().images(updatedImages).build(),
                editedResponses,
                viewModel
            )
        },
        onAddImage = { images ->
            val newJournalImages = images.map { imageInput ->
                JournalImage.builder().s3Key(imageInput.url).height(imageInput.height)
                    .width(imageInput.width).build()
            }
            val updatedImages = journal.images?.toMutableList()?.apply {
                addAll(newJournalImages)
            } ?: newJournalImages.toMutableList()
            updateJournal(
                journal.copyOfBuilder().images(updatedImages).build(),
                editedResponses,
                viewModel
            )
        },
        allowedImageCount = journal.allowedImageCount
    )
}


private fun updateJournal(
    journal: Journal,
    newResponses: List<String>,
    viewModel: SearchJournalModel,
) {
    viewModel.updateJournal(journal.copyOfBuilder().responses(newResponses).build())
}
