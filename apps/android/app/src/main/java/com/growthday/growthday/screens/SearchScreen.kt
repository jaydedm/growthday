package com.growthday.growthday.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import com.growthday.growthday.R
import com.growthday.growthday.models.SearchModel
import com.growthday.growthday.models.data.FetchStatus
import com.growthday.growthday.styles.TextVariant
import com.growthday.growthday.styles.typography
import com.growthday.growthday.utils.Identifiers
import com.growthday.growthday.views.EntityListView
import com.growthday.growthday.views.modifiers.TextField
import com.growthday.growthday.views.modifiers.TextFieldModifiers.textFieldDefault
import com.growthday.growthday.views.modifiers.TextFieldType
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

val LocalMediaSearchModel =
    compositionLocalOf<SearchModel> { error("No MediaSearchModel provided to Search Screen") }

@Preview
@Composable
fun SearchScreen() {
    val searchModel = SearchModel()
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(color = MaterialTheme.colorScheme.background),
        contentAlignment = Alignment.TopCenter
    ) {
        CompositionLocalProvider(
            LocalMediaSearchModel provides searchModel,
        ) {
            SearchForm()
        }
    }
}

@Composable
fun SearchForm() {
    val searchModel = LocalMediaSearchModel.current
    val focusRequester = remember { FocusRequester() }
    val query = searchModel.query
    val debouncedQuery = searchModel.debouncedQuery
    val debounceJob = searchModel.debounceJob
    val scope = rememberCoroutineScope()

    LaunchedEffect(Unit) {
        focusRequester.requestFocus()
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(vertical = 10.dp)
            .focusRequester(focusRequester)
            .testTag(Identifiers.Screens.Search.title),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        TextField(
            type = TextFieldType.Search,
            modifier = Modifier.textFieldDefault(),
            value = searchModel.query.value,
            onValueChange = {
                query.value = it
                debounceJob.value?.cancel()
                debounceJob.value = scope.launch {
                    if (it.isEmpty()) {
                        searchModel.reset()
                    } else {
                        delay(300)
                        debouncedQuery.value = query.value
                        searchModel.search()
                    }
                }
            },
            label = { Text(text = stringResource(R.string.search_topics_or_teachers)) }
        )
        SearchResultList()
    }
}

@Composable
fun SearchResultList() {
    val scope = rememberCoroutineScope()
    val searchModel = LocalMediaSearchModel.current
    val status = searchModel.status.observeAsState()
    val searchResultState = searchModel.searchResults.observeAsState()
    Box(Modifier.fillMaxSize(), contentAlignment = Alignment.TopCenter) {
        when (status.value) {
            FetchStatus.LOADING_DATA -> {
                Box(
                    modifier = Modifier.fillMaxSize(),
                    contentAlignment = Alignment.TopCenter
                ) {
                    CircularProgressIndicator()
                }
            }

            FetchStatus.NO_RESULTS -> {
                Box(
                    modifier = Modifier.fillMaxSize(),
                    contentAlignment = Alignment.TopCenter
                ) {
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Text(
                            text = stringResource(
                                R.string.no_results_found,
                                searchModel.debouncedQuery.value
                            ),
                        )
                        Text(text = stringResource(R.string.please_try_searching_again))
                    }
                }
            }

            FetchStatus.SUCCESS ->
                EntityListView(
                    entities = searchResultState.value,
                    getNextBatch = {
                        scope.launch {
                            searchModel.nextPage(
                                token = searchModel.nextToken.value
                            )
                        }
                    }
                )

            else -> {}
        }
    }
}
