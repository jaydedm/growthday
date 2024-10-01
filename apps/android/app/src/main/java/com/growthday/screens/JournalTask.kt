package com.growthday.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.amplifyframework.datastore.generated.model.Journal
import com.growthday.models.SearchJournalModel
import com.growthday.models.formattedDate
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.ui.components.JournalCard
import com.growthday.utils.HtmlTextComponent
import com.growthday.views.journal.CreateJournal
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun JournalTask(
    parentId: String,
    question: String?,
    isEnabled: Boolean,
    onJournalCreated: () -> Unit,
    viewModel: SearchJournalModel = viewModel(),
) {
    val scope = rememberCoroutineScope()
    val journals by viewModel.journals.collectAsState()
    var showJournalSheet by remember { mutableStateOf(false) }
    val bottomSheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    var selectedJournal by remember { mutableStateOf<Journal?>(null) }

    viewModel.setParentId(parentId)

    Column(
        modifier = Modifier.fillMaxWidth()
    ) {
        val taskJournals = journals.filter { it.parentId == parentId }
        if (taskJournals.isNotEmpty()) {
            LazyRow(
                modifier = Modifier.fillMaxWidth()
            ) {
                items(taskJournals) { journal ->
                    JournalCard(
                        journal = journal,
                        isFromChallenge = true,
                        onJournalClick = {
                            scope.launch {
                                selectedJournal = journal
                                showJournalSheet = true
                                bottomSheetState.show()
                            }
                        }
                    )
                    LaunchedEffect(journal.id) {
                        if (journal.id == journals.lastOrNull()?.id) {
                            viewModel.loadMoreJournals()
                        }
                    }
                }
            }
        } else {
            Button(
                onClick = {
                    if (isEnabled) {
                        scope.launch {
                            selectedJournal = null
                            showJournalSheet = true
                            bottomSheetState.show()
                        }
                    }
                },
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(text = "Write Journal Entry")
            }
        }

        if (showJournalSheet) {
            ModalBottomSheet(
                dragHandle = {},
                onDismissRequest = {
                    scope.launch {
                        bottomSheetState.hide()
                        showJournalSheet = false
                    }
                },
                sheetState = bottomSheetState
            ) {
                JournalBottomSheet(
                    viewModel = viewModel,
                    question = question,
                    selectedJournal = selectedJournal,
                    onJournalCreated = {
                        scope.launch {
                            bottomSheetState.hide()
                            showJournalSheet = false
                        }
                        onJournalCreated()
                    }
                )
            }
        }
    }
}

@Composable
fun JournalBottomSheet(
    viewModel: SearchJournalModel,
    question: String?,
    selectedJournal: Journal?,
    onJournalCreated: () -> Unit,
) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier
            .fillMaxWidth()
            .background(MaterialTheme.colorScheme.background)
    ) {
        Text(
            text = selectedJournal?.formattedDate ?: "Create Entry",
            style = typography(textVariant = TextVariant.Heading5),
            modifier = Modifier.padding(16.dp)
        )

        Box(
            modifier = Modifier
                .padding(horizontal = 16.dp)
                .heightIn(max = 190.dp)
                .verticalScroll(rememberScrollState())
        ) {
            HtmlTextComponent(html = question.orEmpty(), textVariant = TextVariant.SubHeading2)
        }

        selectedJournal?.let {
            Text(
                text = selectedJournal.responses.firstOrNull().orEmpty(),
                style = MaterialTheme.typography.bodyMedium,
                textAlign = TextAlign.Start,
                modifier = Modifier
                    .padding(16.dp)
                    .fillMaxWidth(),
            )
            Spacer(modifier = Modifier.height(200.dp))
        } ?: kotlin.run {
            CreateJournal(
                modifier = Modifier.fillMaxHeight(0.65f),
                viewModel = viewModel,
                isPromptSelected = false,
                onJournalCreated = onJournalCreated
            )
        }
    }
}
