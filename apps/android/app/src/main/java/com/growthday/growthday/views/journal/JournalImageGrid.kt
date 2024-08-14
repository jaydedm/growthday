package com.growthday.growthday.views.journal

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.staggeredgrid.LazyVerticalStaggeredGrid
import androidx.compose.foundation.lazy.staggeredgrid.StaggeredGridCells
import androidx.compose.foundation.lazy.staggeredgrid.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.JournalImage
import com.amplifyframework.storage.StorageAccessLevel
import com.growthday.growthday.models.ImageInput
import com.growthday.growthday.views.ImagePicker
import com.growthday.growthday.views.ImageViewer

@Composable
fun JournalImageGrid(
    images: List<JournalImage>,
    enableFullScreen: Boolean = false,
    onDelete: ((ImageInput) -> Unit)? = null,
    onAddImage: ((List<ImageInput>) -> Unit)? = null,
    allowedImageCount: Int = 10
) {
    LazyVerticalStaggeredGrid(
        columns = StaggeredGridCells.Fixed(2),
        verticalItemSpacing = 4.dp,
        horizontalArrangement = Arrangement.spacedBy(4.dp),
        modifier = Modifier
            .fillMaxWidth()
            .heightIn(max = 5000.dp)
    ) {
        items(images, key = { it.s3Key }) { journalImage ->
            val aspectRatio = if (journalImage.width != null && journalImage.height != null) {
                journalImage.width.toFloat() / journalImage.height.toFloat()
            } else {
                1f
            }
            val itemHeight = 150.dp / aspectRatio
            ImageViewer(
                imageInput = ImageInput(
                    height = journalImage.height ?: 150,
                    width = journalImage.width ?: 150,
                    url = journalImage.s3Key
                ),
                height = itemHeight,
                width = 150.dp,
                enableFullScreen = enableFullScreen,
                onDelete = onDelete
            )
        }

        if (onAddImage != null && allowedImageCount > 0) {
            item {
                JournalAddImageButton(onAddImage, allowedImageCount)
            }
        }
    }
}

@Composable
fun JournalAddImageButton(onAddImage: (List<ImageInput>) -> Unit, allowedImageCount: Int) {
    Row(
        modifier = Modifier
            .padding(2.dp)
            .clip(RoundedCornerShape(8.dp))
            .background(MaterialTheme.colorScheme.surfaceContainerLow)
            .height(90.dp)
            .width(90.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.Center
    ) {
        ImagePicker(
            multiSelection = true,
            onChange = onAddImage,
            featureName = "journal",
            access = StorageAccessLevel.PRIVATE,
            maxItems = allowedImageCount,
        ) {}
    }
}

