package com.growthday.growthday.views.feedback

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.wrapContentSize
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowDropDown
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.tooling.preview.Preview
import com.growthday.growthday.R
import com.growthday.growthday.styles.TextVariant
import com.growthday.growthday.styles.typography

@Composable
fun FeedbackCategoryPicker(
    title: String,
    selection: String,
    onSelectionChange: (String) -> Unit,
    categories: List<String>
) {
    var expanded by remember { mutableStateOf(false) }
    var currentSelection by remember { mutableStateOf(selection) }

    LaunchedEffect(categories) {
        if (currentSelection.isEmpty() && categories.isNotEmpty()) {
            currentSelection = categories.first()
            onSelectionChange(currentSelection)
        }
    }

    Row(
        modifier = Modifier
            .fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = title,
            style = typography(textVariant = TextVariant.Body)
        )
        Spacer(modifier = Modifier.weight(1f))
        Box(
            modifier = Modifier.wrapContentSize(Alignment.CenterEnd)
        ) {
            TextButton(onClick = { expanded = true }) {
                Text(
                    text = if (currentSelection.isEmpty()) stringResource(R.string.select) else currentSelection,
                    style = typography(textVariant = TextVariant.Body)
                    )
                Icon(
                    imageVector = Icons.Default.ArrowDropDown,
                    contentDescription = null,
                )
            }
            DropdownMenu(
                expanded = expanded,
                onDismissRequest = { expanded = false }
            ) {
                categories.forEach { category ->
                    DropdownMenuItem(
                        text = { Text(category) },
                        onClick = {
                            currentSelection = category
                            onSelectionChange(currentSelection)
                            expanded = false
                        }
                    )
                }
            }
        }
    }
}

@Preview(showBackground = true)
@Composable
fun FeedbackCategoryPickerPreview() {
    var selectedCategory by remember { mutableStateOf("") }
    FeedbackCategoryPicker(
        title = "Category",
        selection = selectedCategory,
        onSelectionChange = { selectedCategory = it },
        categories = listOf("Home", "Journal", "Checklist", "Other")
    )
}
