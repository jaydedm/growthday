package com.growthday.views.notes

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.FilterList
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import com.growthday.models.SearchNoteModel

@Composable
fun NoteFilterView(viewModel: SearchNoteModel) {
    var showFilterSheet by remember { mutableStateOf(false) }
    val showPinned by viewModel.showPinned.collectAsState()

    Row(
        horizontalArrangement = Arrangement.Start,
        modifier = Modifier
            .padding(end = 8.dp)
            .width(24.dp)
    ) {
        IconButton(onClick = { showFilterSheet = true }) {
            Icon(
                imageVector = Icons.Filled.FilterList,
                contentDescription = "Filter",
            )
            if (showPinned) {
                Box(
                    modifier = Modifier
                        .offset(x = (8).dp, y = (-8).dp)
                        .size(6.dp)
                        .background(Color.Red, shape = CircleShape)
                )
            }
        }
    }

    if (showFilterSheet) {
        FilterSheetView(viewModel = viewModel, onDismissRequest = { showFilterSheet = false })
    }
}
