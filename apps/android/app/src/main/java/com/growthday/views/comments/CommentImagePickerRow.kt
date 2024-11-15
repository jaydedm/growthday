package com.growthday.views.comments

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.CdnImage
import com.growthday.views.CommentImageComponent

@Composable
fun CommentImagePickerRow(
    size: Int,
    imageInputs: List<CdnImage?>,
    showDelete: Boolean,
    onDelete: ((CdnImage) -> Unit)? = null,
) {
    LazyRow(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.Center
    ) {
        items(imageInputs, key = { it?.url.orEmpty() }) { input ->
            Box(modifier = Modifier.padding(end = 8.dp)) {
                input?.let {
                    CommentImageComponent(
                        size = size,
                        image = it,
                        showDeleteIcon = showDelete,
                        onDelete = onDelete
                    )
                }
            }
        }
    }
}
