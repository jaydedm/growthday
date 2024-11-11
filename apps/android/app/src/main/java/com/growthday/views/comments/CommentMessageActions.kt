package com.growthday.views.comments

import androidx.compose.foundation.layout.Box
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.res.stringResource
import androidx.lifecycle.viewmodel.compose.viewModel
import com.growthday.R
import com.growthday.models.CommentItem
import com.growthday.models.CommentViewModel

@Composable
fun CommentMessageActions(
    profileId: String,
    comment: CommentItem,
    onEdit: () -> Unit,
    onDelete: () -> Unit,
    onRemoveImage: () -> Unit,
) {
    var expanded by remember { mutableStateOf(true) }
    val isUserSelf = profileId == comment.author?.publicProfileId

    Box {
        DropdownMenu(
            expanded = expanded,
            onDismissRequest = { expanded = false },
        ) {
            if (isUserSelf) {
                DropdownMenuItem(
                    text = { Text(stringResource(R.string.edit)) },
                    onClick = {
                        expanded = false
                        onEdit()
                    }
                )

                DropdownMenuItem(
                    text = { Text(stringResource(R.string.delete)) },
                    onClick = {
                        expanded = false
                        onDelete()
                    }
                )

                if (comment.images?.isNotEmpty() == true) {
                    DropdownMenuItem(
                        text = { Text(stringResource(R.string.remove_image)) },
                        onClick = {
                            expanded = false
                            onRemoveImage()
                        }
                    )
                }
            }
        }
    }
}
