package com.growthday.growthday.views.journal

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.growthday.growthday.models.ImageInput
import com.growthday.growthday.views.ImageViewer

@Composable
fun JournalImagePickerRow(
    imageInputs: List<ImageInput>,
    onImageDelete: (ImageInput) -> Unit
) {
    LazyRow(
        modifier = Modifier.fillMaxWidth(),
        contentPadding = PaddingValues(horizontal = 8.dp),
    ) {
        items(imageInputs, key = { it.url }) { input ->
            Box(modifier = Modifier.padding(horizontal = 8.dp)) {
                ImageViewer(
                    imageInput = input,
                    height = 60.dp,
                    width = 60.dp,
                    enableFullScreen = true,
                    showDeleteIcon = true,
                    onDelete = { onImageDelete(input) }
                )
            }
        }
    }
}
