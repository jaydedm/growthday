package com.growthday.views.journal

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ElevatedCard
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.JournalType
import com.google.accompanist.swiperefresh.SwipeRefresh
import com.google.accompanist.swiperefresh.rememberSwipeRefreshState
import com.growthday.R
import com.growthday.models.CreateJournalViewModel
import com.growthday.models.SearchJournalModel
import com.growthday.styles.DayBreak
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.SkeletonView

@Composable
fun JournalList(viewModel: SearchJournalModel, createVm: CreateJournalViewModel) {
    // State variables to hold journals, loading status, selected journal type, and refreshing status
    val journals by viewModel.journals.collectAsState()
    val isLoading by viewModel.isLoading.collectAsState()
    val isLoadingMore by viewModel.isLoadingMore.collectAsState()
    val selectedJournalType by viewModel.selectedJournalType.collectAsState()
    val isRefreshing by viewModel.isLoading.collectAsState()

    // Swipe to refresh layout
    SwipeRefresh(
        state = rememberSwipeRefreshState(isRefreshing),
        onRefresh = { viewModel.searchJournals() }
    ) {
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .background(MaterialTheme.colorScheme.surfaceContainerLow)
        ) {
            item { JournalCreatePlaceholder(createVm) }
            item { JournalHeader(selectedJournalType, viewModel) }
            if (journals.isNotEmpty()) {
                item { JournalSearchBar(viewModel) }
            }
            when {
                isLoading && journals.isEmpty() -> item { JournalLoadingState() }
                journals.isEmpty() -> item { JournalEmptyState() }
                else -> {
                    items(journals) { journal ->
                        JournalCard(journal = journal)
                        LaunchedEffect(journal.id) {
                            if (journal.id == journals.lastOrNull()?.id) {
                                viewModel.loadMoreJournals()
                            }
                        }
                    }
                    item {
                        if (isLoadingMore) {
                            JournalLoadingIndicator()
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun JournalHeader(selectedJournalType: JournalType?, viewModel: SearchJournalModel) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(start = 16.dp, end = 4.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = stringResource(R.string.activity),
            style = typography(textVariant = TextVariant.Heading4)
        )
        Spacer(modifier = Modifier.weight(1f))
        JournalTypeDropdownMenu(selectedJournalType, viewModel)
    }
}

@Composable
fun JournalLoadingState() {
    Column(
        modifier = Modifier.fillMaxSize(),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Spacer(modifier = Modifier.height(16.dp))
        JournalSkeleton()
        JournalSkeleton()
    }
}

@Composable
fun JournalSkeleton() {
    val secondaryColor = remember { Color.Gray.copy(alpha = 0.3f) }

    ElevatedCard(
        modifier = Modifier
            .fillMaxWidth()
            .height(120.dp)
            .padding(horizontal = 16.dp, vertical = 8.dp),
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .fillMaxHeight()
                .background(color = MaterialTheme.colorScheme.background)
                .padding(horizontal = 16.dp, vertical = 16.dp),
        ) {
            SkeletonView(
                color = secondaryColor,
                modifier = Modifier
                    .width(100.dp)
                    .height(12.dp)
                    .clip(RoundedCornerShape(4.dp))
            )
            Spacer(modifier = Modifier.height(16.dp))

            SkeletonView(
                color = secondaryColor,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(20.dp)
                    .clip(RoundedCornerShape(4.dp))
            )
            Spacer(modifier = Modifier.height(8.dp))

            SkeletonView(
                color = secondaryColor,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(20.dp)
                    .clip(RoundedCornerShape(4.dp))
            )
        }
    }
}

@Composable
private fun JournalLoadingIndicator() {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(16.dp),
        horizontalArrangement = Arrangement.Center
    ) {
        CircularProgressIndicator(
            modifier = Modifier.size(16.dp),
            strokeWidth = 2.dp,
            color = DayBreak
        )
    }
}

@Composable
fun JournalEmptyState() {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 16.dp)
            .background(
                color = MaterialTheme.colorScheme.background,
                shape = RoundedCornerShape(8.dp)
            )
            .padding(vertical = 24.dp, horizontal = 8.dp),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Image(
            painter = painterResource(R.drawable.journal_empty),
            modifier = Modifier.size(160.dp),
            contentDescription = null
        )
        Text(
            text = stringResource(R.string.no_journals_written_yet),
            style = typography(TextVariant.Heading4),
            modifier = Modifier.padding(top = 8.dp)
        )
        Text(
            text = stringResource(R.string.no_journals_written_message),
            color = Color.Gray,
            style = typography(TextVariant.BodySmall),
            textAlign = TextAlign.Center,
            modifier = Modifier.padding(top = 8.dp)
        )
    }
}
