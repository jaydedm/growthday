package com.growthday.views.chat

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
import com.amplifyframework.datastore.generated.model.MessagePinnedState
import com.growthday.R
import com.growthday.models.ChatMessage
import com.growthday.models.ChatMessageViewModel

@Composable
fun ChatMessageActions(
    message: ChatMessage,
    onEdit: () -> Unit,
    onDelete: () -> Unit,
    viewModel: ChatMessageViewModel = viewModel(),
) {
    var expanded by remember { mutableStateOf(true) }

    val isUserSelf = viewModel.userProfile?.publicProfileId == message.author?.publicProfileId
    val isUserBanned = message.author?.owner?.let {
        viewModel.chatRoom?.bannedUsers?.contains(it)
    } == true

    Box {
        DropdownMenu(
            expanded = expanded,
            onDismissRequest = { expanded = false },
        ) {
            if (!viewModel.isBanned) {
                if (isUserSelf) {
                    DropdownMenuItem(
                        text = { Text(stringResource(R.string.edit)) },
                        onClick = {
                            expanded = false
                            onEdit()
                        }
                    )
                }

                if (viewModel.isModerator) {
                    DropdownMenuItem(
                        text = {
                            Text(
                                if (message.messagePinnedState == MessagePinnedState.PINNED) {
                                    stringResource(R.string.unpin)
                                } else {
                                    stringResource(R.string.pin)
                                }
                            )
                        },
                        onClick = {
                            expanded = false
                            pinUnPinMessage(message, viewModel)
                        }
                    )
                }

                if (viewModel.isModerator || isUserSelf) {
                    DropdownMenuItem(
                        text = { Text(stringResource(R.string.delete)) },
                        onClick = {
                            expanded = false
                            onDelete()
                        }
                    )
                }

                if (viewModel.isModerator && !isUserBanned) {
                    DropdownMenuItem(
                        text = { Text(stringResource(R.string.ban_user)) },
                        onClick = {
                            expanded = false
                            message.author?.publicProfileId?.let { profileId ->
                                viewModel.banUser(profileId)
                            }
                        }
                    )
                }
            }
        }
    }
}

fun pinUnPinMessage(message: ChatMessage, viewModel: ChatMessageViewModel) {
    val messagePinnedState = when (message.messagePinnedState) {
        MessagePinnedState.PINNED -> MessagePinnedState.UNPINNED
        else -> MessagePinnedState.PINNED
    }
    val updatedMessage = message.copy(messagePinnedState = messagePinnedState)
    viewModel.editMessage(updatedMessage)
}
