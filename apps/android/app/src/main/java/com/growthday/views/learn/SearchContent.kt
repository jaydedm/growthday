package com.growthday.views.learn

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.MutableState
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.Entity
import com.growthday.R
import com.growthday.models.SearchModel
import com.growthday.screens.LoadingIndicator
import com.growthday.services.api.FetchStatus
import com.growthday.views.EntityInfiniteScrollViewAlt

@Composable
fun SearchContent(
    searchStatus: FetchStatus?,
    debouncedQuery: MutableState<String>,
    searchResults: List<Entity>?,
    searchModel: SearchModel,
) {
    Box(
        modifier = Modifier.fillMaxSize()
    ) {
        when (searchStatus) {
            FetchStatus.LOADING_DATA -> {
                LoadingIndicator()
            }

            FetchStatus.NO_RESULTS -> {
                Column(
                    modifier = Modifier
                        .align(Alignment.Center)
                        .padding(16.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center
                ) {
                    Text(
                        text = stringResource(
                            R.string.no_results_found,
                            debouncedQuery.value
                        ),
                        textAlign = TextAlign.Center
                    )
                    Text(
                        text = stringResource(R.string.please_try_searching_again),
                        textAlign = TextAlign.Center
                    )
                }
            }

            FetchStatus.SUCCESS -> {
                EntityInfiniteScrollViewAlt(
                    entities = searchResults,
                    getNextBatch = { searchModel.nextPage() }
                )
            }

            else -> {
                // no-op
            }
        }
    }
}
