package com.growthday.views.chat

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.material.CircularProgressIndicator
import androidx.compose.material.FloatingActionButton
import androidx.compose.material.Icon
import androidx.compose.material.MaterialTheme
import androidx.compose.material.ModalBottomSheetLayout
import androidx.compose.material.ModalBottomSheetValue
import androidx.compose.material.Text
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.KeyboardArrowDown
import androidx.compose.material.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.growthday.R
import com.growthday.models.ChatMessage
import com.growthday.models.ChatMessageViewModel
import kotlinx.coroutines.launch

@Composable
fun ChatListView(
    entityId: String,
    viewModel: ChatMessageViewModel = hiltViewModel(),
) {
    val messages by viewModel.list.collectAsState()
    val isLoading by viewModel.isLoading.collectAsState()
    var isLoadingOlderMessages by remember { mutableStateOf(false) }
    var selectedMessageForEdit by remember { mutableStateOf<ChatMessage?>(null) }

    val listState = rememberLazyListState()
    val coroutineScope = rememberCoroutineScope()
    val messageActionsSheetState = rememberModalBottomSheetState(
        initialValue = ModalBottomSheetValue.Hidden,
        skipHalfExpanded = true
    )

    val isAtBottom by remember {
        derivedStateOf {
            listState.firstVisibleItemIndex == 0 && listState.firstVisibleItemScrollOffset == 0
        }
    }

    LaunchedEffect(Unit) {
        viewModel.getMessageList(entityId)
    }

    ModalBottomSheetLayout(
        sheetState = messageActionsSheetState,
        sheetContent = {
            selectedMessageForEdit?.let {
                EditMessageModal(
                    editedText = it.content,
                    onSave = { newMessage ->
                        saveEditedMessage(
                            message = it,
                            editedMessageText = newMessage,
                            viewModel = viewModel,
                            hideSheet = {
                                coroutineScope.launch {
                                    messageActionsSheetState.hide()
                                }
                            }
                        )
                    }
                )
            }
        }
    ) {
        Box(modifier = Modifier.fillMaxSize()) {
            if (isLoading) {
                CircularProgressIndicator(modifier = Modifier.align(Alignment.Center))
            } else if (viewModel.chatRoom == null) {
                Text(
                    text = stringResource(R.string.chat_room_not_active),
                    modifier = Modifier.align(Alignment.Center),
                    color = Color.Gray
                )
            }

            LazyColumn(
                state = listState,
                reverseLayout = true,
                modifier = Modifier
                    .fillMaxSize()
                    .padding(16.dp)
            ) {
                items(messages, key = { it.id }) { message ->
                    var showMessageActions by remember { mutableStateOf(false) }

                    MessageItemView(message = message) {
                        showMessageActions = true
                    }

                    Spacer(modifier = Modifier.height(8.dp))

                    if (message == messages.first()) {
                        LaunchedEffect(Unit) {
                            if (!isLoadingOlderMessages && !isAtBottom) {
                                isLoadingOlderMessages = true
                                viewModel.loadMoreMessages()
                                isLoadingOlderMessages = false
                            }
                        }
                    }

                    if (showMessageActions) {
                        ChatMessageActions(
                            message = message,
                            onEdit = {
                                showMessageActions = false
                                selectedMessageForEdit = message
                                coroutineScope.launch { messageActionsSheetState.show() }
                            },
                            onDelete = {
                                showMessageActions = false
                                viewModel.deleteMessage(message)
                            }
                        )
                    }
                }
            }

            if (!isAtBottom) {
                FloatingActionButton(
                    onClick = {
                        coroutineScope.launch {
                            listState.animateScrollToItem(0)
                        }
                    },
                    modifier = Modifier
                        .align(Alignment.BottomEnd)
                        .padding(16.dp),
                    backgroundColor = MaterialTheme.colors.primary
                ) {
                    Icon(
                        imageVector = Icons.Default.KeyboardArrowDown,
                        contentDescription = "scroll to bottom"
                    )
                }
            }
        }

        LaunchedEffect(messages.size) {
            if (messages.isNotEmpty() && isAtBottom) {
                listState.animateScrollToItem(0)
            }
        }
    }
}

private fun saveEditedMessage(
    message: ChatMessage?,
    editedMessageText: String,
    viewModel: ChatMessageViewModel,
    hideSheet: () -> Unit,
) {
    message?.let {
        val updatedMessage = it.copy(content = editedMessageText)
        viewModel.editMessage(updatedMessage)
        hideSheet()
    }
}
