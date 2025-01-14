package com.growthday.views.comments

import androidx.compose.foundation.layout.Box
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.res.stringResource
import com.growthday.R
import com.growthday.models.CommentItem

@Composable
fun CommentMessageActions(
    profileId: String,
    expanded: Boolean,
    comment: CommentItem,
    isUserModerator: Boolean,
    onDismiss: () -> Unit,
    onEdit: () -> Unit,
    onDelete: () -> Unit,
    onRemoveImage: () -> Unit,
) {
    val isUserSelf = profileId == comment.author?.publicProfileId

    Box {
        DropdownMenu(
            expanded = expanded,
            containerColor = MaterialTheme.colorScheme.background,
            onDismissRequest = { onDismiss() },
        ) {
            if (isUserSelf) {
                DropdownMenuItem(
                    text = { Text(stringResource(R.string.edit)) },
                    onClick = {
                        onDismiss()
                        onEdit()
                    }
                )
            }

            if (isUserSelf || isUserModerator) {
                DropdownMenuItem(
                    text = { Text(stringResource(R.string.delete)) },
                    onClick = {
                        onDismiss()
                        onDelete()
                    }
                )
            }


            if (comment.images?.isNotEmpty() == true) {
                DropdownMenuItem(
                    text = { Text(stringResource(R.string.remove_image)) },
                    onClick = {
                        onDismiss()
                        onRemoveImage()
                    }
                )
            }
        }
    }
}
