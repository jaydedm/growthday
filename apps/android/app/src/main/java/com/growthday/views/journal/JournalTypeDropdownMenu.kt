package com.growthday.views.journal

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.wrapContentSize
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowDropDown
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import com.amplifyframework.datastore.generated.model.JournalType
import com.growthday.R
import com.growthday.models.SearchJournalModel
import com.growthday.models.displayName

@Composable
fun JournalTypeDropdownMenu(selectedJournalType: JournalType?, viewModel: SearchJournalModel) {
    var expanded by remember { mutableStateOf(false) }

    Box(
        modifier = Modifier.wrapContentSize(Alignment.TopEnd)
    ) {
        TextButton(onClick = { expanded = true }) {
            Text(
                text = selectedJournalType?.displayName ?: stringResource(R.string.all),
                color = MaterialTheme.colorScheme.onSurface
            )
            Icon(
                imageVector = Icons.Default.ArrowDropDown,
                contentDescription = null,
                tint = MaterialTheme.colorScheme.onSurface
            )
        }
        DropdownMenu(
            expanded = expanded,
            onDismissRequest = { expanded = false }
        ) {
            DropdownMenuItem(
                text = {
                    Text(
                        text = stringResource(R.string.all),
                        color = MaterialTheme.colorScheme.onSurface
                    )
                },
                onClick = {
                    viewModel.updateSelectedJournalType(null)
                    viewModel.searchJournals()
                    expanded = false
                }
            )
            JournalType.entries.forEach { type ->
                DropdownMenuItem(
                    text = {
                        Text(
                            text = type.displayName,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                    },
                    onClick = {
                        viewModel.updateSelectedJournalType(type)
                        viewModel.searchJournals()
                        expanded = false
                    }
                )
            }
        }
    }
}
