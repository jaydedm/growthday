package com.growthday.views.notes

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.input.ImeAction
import com.growthday.R
import com.growthday.models.SearchNoteModel
import com.growthday.utils.Identifiers
import com.growthday.views.modifiers.TextField
import com.growthday.views.modifiers.TextFieldModifiers.textFieldDefault
import com.growthday.views.modifiers.TextFieldType

@Composable
fun SearchBar(viewModel: SearchNoteModel) {
    val keyboardController = LocalSoftwareKeyboardController.current
    var text by remember { mutableStateOf(viewModel.query.value) }
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .testTag(Identifiers.Screens.Search.title),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        TextField(
            type = TextFieldType.Search,
            modifier = Modifier.textFieldDefault(),
            value = text,
            onValueChange = {
                text = it
                viewModel.updateQuery(it)

                if (it == "") {
                    viewModel.updateQuery(text)
                    viewModel.search()
                }
            },
            label = { Text(text = stringResource(R.string.search_label)) },
            keyboardOptions = KeyboardOptions.Default.copy(
                imeAction = ImeAction.Search
            ),
            keyboardActions = KeyboardActions(
                onSearch = {
                    viewModel.updateQuery(text)
                    viewModel.search()
                    if (keyboardController != null) {
                        keyboardController.hide()
                    }
                }
            )
        )
    }
}
