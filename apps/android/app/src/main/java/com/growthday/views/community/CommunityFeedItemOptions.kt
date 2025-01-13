package com.growthday.views.community

import androidx.compose.foundation.layout.Box
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.MoreVert
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import com.amplifyframework.datastore.generated.model.CommunityItem
import com.growthday.LocalAuthSession
import com.growthday.models.AuthSessionModel
import com.growthday.models.CommunityFeedListViewModel
import com.growthday.views.comments.EditCommentModal
import kotlinx.coroutines.launch

@Composable
fun CommunityFeedItemOptions(
    item: CommunityItem?,
    viewModel: CommunityFeedListViewModel,
) {
    val authSessionModel: AuthSessionModel = LocalAuthSession.current
    val coroutineScope = rememberCoroutineScope()
    var showMenu by remember { mutableStateOf(false) }
    var showEditDialog by remember { mutableStateOf(false) }
    var editedCommentText by remember { mutableStateOf(item?.content.orEmpty()) }
    var isUserSelf = false
    var hasActions = false

    LaunchedEffect(item?.commentId) {
        isUserSelf = viewModel.selfPublicProfileId == item?.authorId
        hasActions = isUserSelf || (authSessionModel.groups.value?.contains("content") == true)
    }

    if (hasActions) {
        Box {
            IconButton(onClick = { showMenu = true }) {
                Icon(imageVector = Icons.Default.MoreVert, contentDescription = "Options")
            }

            DropdownMenu(
                expanded = showMenu,
                onDismissRequest = { showMenu = false }
            ) {
                if (isUserSelf) {
                    DropdownMenuItem(
                        text = { Text("Edit") },
                        onClick = {
                            editedCommentText = item?.content.orEmpty()
                            showEditDialog = true
                            showMenu = false
                        }
                    )
                    if (!item?.images.isNullOrEmpty()) {
                        DropdownMenuItem(
                            text = { Text("Remove Image") },
                            onClick = {
                                coroutineScope.launch {
                                    viewModel.deleteCommentImage(item)
                                }
                                showMenu = false
                            }
                        )
                    }
                    DropdownMenuItem(
                        text = { Text("Delete") },
                        onClick = {
                            coroutineScope.launch {
                                viewModel.deleteComment(item?.commentId.orEmpty())
                            }
                            showMenu = false
                        }
                    )
                }
                if (authSessionModel.groups.value?.contains("content") == true) {
                    DropdownMenuItem(
                        text = { Text("Delete") },
                        onClick = {
                            coroutineScope.launch {
                                viewModel.deleteComment(item?.commentId.orEmpty())
                            }
                            showMenu = false
                        }
                    )
                }
            }
        }

        if (showEditDialog) {
            EditCommentModal(
                editedText = editedCommentText,
                onSave = { newText ->
                    saveEditedComment(
                        item = item,
                        updatedContent = newText,
                        viewModel = viewModel
                    )
                    showEditDialog = false
                }
            )
        }
    }
}

private fun saveEditedComment(
    item: CommunityItem?,
    updatedContent: String,
    viewModel: CommunityFeedListViewModel,
) {
    val updatedItem = item?.copyOfBuilder()
        ?.content(updatedContent)
        ?.build()

    viewModel.editComment(updatedItem)
}
