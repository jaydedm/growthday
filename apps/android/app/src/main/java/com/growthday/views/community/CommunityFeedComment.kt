package com.growthday.views.community

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.CommunityItem
import com.growthday.utils.HtmlTextComponent
import com.growthday.views.comments.CommentImagePickerRow

@Composable
fun CommunityFeedComment(item: CommunityItem) {
    Column(modifier = Modifier.fillMaxWidth()) {
        if (item.images != null && item.images.isNotEmpty()) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.Center
            ) {
                CommentImagePickerRow(
                    size = 150,
                    imageInputs = item.images,
                    showDelete = false
                )
            }
        }

        Spacer(modifier = Modifier.height(8.dp))

        item.content?.let { content ->
            HtmlTextComponent(html = content, showMaxLines = true)
        }
    }
}
