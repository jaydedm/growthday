package com.growthday.views.learn

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.unit.dp
import com.growthday.R
import com.growthday.models.SearchModel
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

@Composable
fun LearnSearchView(
    searchModel: SearchModel,
    debouncedQuery: MutableState<String>,
) {
    val scope = rememberCoroutineScope()
    val query = searchModel.query
    val debounceJob = searchModel.debounceJob

    Surface(
        color = MaterialTheme.colorScheme.onPrimary,
        shape = RoundedCornerShape(8.dp),
        shadowElevation = (1.5).dp,
        modifier = Modifier
            .fillMaxWidth()
            .padding(end = 16.dp)
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.padding(start = 16.dp)
        ) {
            Icon(
                imageVector = Icons.Default.Search,
                contentDescription = null,
                tint = MaterialTheme.colorScheme.tertiary,
                modifier = Modifier.size(24.dp)
            )
            BasicTextField(
                value = query.value,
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
                decorationBox = { innerTextField ->
                    Box(
                        contentAlignment = Alignment.CenterStart,
                        modifier = Modifier
                            .background(Color.Transparent)
                            .fillMaxWidth()
                            .height(56.dp)
                            .padding(16.dp)
                    ) {
                        if (query.value.isEmpty()) {
                            Text(
                                text = stringResource(R.string.search_topics_or_teachers),
                                style = typography(TextVariant.Body),
                                color = MaterialTheme.colorScheme.tertiary
                            )
                        }
                        innerTextField()
                    }
                },
                textStyle = typography(TextVariant.Body).copy(color = MaterialTheme.colorScheme.tertiary),
                cursorBrush = SolidColor(MaterialTheme.colorScheme.tertiary),
                keyboardOptions = KeyboardOptions.Default.copy(
                    imeAction = ImeAction.Unspecified
                ),
                singleLine = true,
                modifier = Modifier.weight(1f)
            )
            if (query.value.isNotEmpty()) {
                IconButton(
                    onClick = {
                        query.value = ""
                        debouncedQuery.value = ""
                        searchModel.reset()
                    }
                ) {
                    Icon(
                        imageVector = Icons.Default.Close,
                        contentDescription = null,
                        tint = MaterialTheme.colorScheme.tertiary
                    )
                }
            }
        }
    }
}
