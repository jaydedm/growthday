package com.growthday.views.chat

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.material.ModalBottomSheetLayout
import androidx.compose.material.ModalBottomSheetValue
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.KeyboardArrowDown
import androidx.compose.material.rememberModalBottomSheetState
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshotFlow
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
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
    val pinnedMessageList = viewModel.pinnedMessageList
    var isLoadingOlderMessages by remember { mutableStateOf(false) }
    var selectedMessageForEdit by remember { mutableStateOf<ChatMessage?>(null) }
    var messageText by remember { mutableStateOf("") }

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

    LaunchedEffect(messages.size) {
        if (messages.isNotEmpty()) {
            if (isAtBottom) {
                coroutineScope.launch {
                    listState.animateScrollToItem(0)
                }
            } else {
                val firstVisibleItemIndex = listState.firstVisibleItemIndex
                val firstVisibleItemScrollOffset = listState.firstVisibleItemScrollOffset

                coroutineScope.launch {
                    listState.scrollToItem(firstVisibleItemIndex + 1, firstVisibleItemScrollOffset)
                }
            }
        }
    }

    LaunchedEffect(Unit) {
        if (messages.isEmpty()) {
            viewModel.getMessageList(entityId)
        }
    }

    LaunchedEffect(listState) {
        snapshotFlow {
            Triple(
                listState.firstVisibleItemIndex,
                isLoadingOlderMessages,
                isAtBottom
            )
        }.collect { (firstVisibleItemIndex, isLoading, atBottom) ->
            if (firstVisibleItemIndex <= 5 && !isLoading && !atBottom) {
                isLoadingOlderMessages = true
                viewModel.loadMoreMessages()
                isLoadingOlderMessages = false
            }
        }
    }

    Scaffold(
        modifier = Modifier
            .fillMaxHeight(fraction = 0.95f)
            .fillMaxWidth(),
        bottomBar = {
            if (!viewModel.isBanned && !isLoading && !messageActionsSheetState.isVisible) {
                ChatMessageInput(
                    messageText = messageText,
                    onMessageTextChanged = { messageText = it },
                    profileAvatar = viewModel.userProfile?.profileImage?.url,
                    onSend = {
                        viewModel.create(messageText)
                        messageText = ""
                        coroutineScope.launch {
                            listState.animateScrollToItem(0)
                        }
                    }
                )
            }
        }
    ) { innerPadding ->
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
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(bottom = innerPadding.calculateBottomPadding())
            ) {
                Column(modifier = Modifier.fillMaxSize()) {
                    if (isLoading) {
                        CircularProgressIndicator(modifier = Modifier.align(Alignment.CenterHorizontally))
                    } else if (viewModel.chatRoom == null) {
                        Text(
                            text = stringResource(R.string.chat_room_not_active),
                            modifier = Modifier.align(Alignment.CenterHorizontally),
                        )
                    } else {
                        if (pinnedMessageList.isNotEmpty()) {
                            PinnedMessagesBanner(pinnedMessages = pinnedMessageList)
                        }
                        LazyColumn(
                            state = listState,
                            reverseLayout = true,
                            modifier = Modifier
                                .weight(1f)
                                .padding(horizontal = 16.dp)
                        ) {
                            itemsIndexed(messages) { _, message ->
                                var showMessageActions by remember { mutableStateOf(false) }

                                MessageItemView(message = message) {
                                    showMessageActions = true
                                }

                                Spacer(modifier = Modifier.height(8.dp))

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
                        containerColor = MaterialTheme.colorScheme.primary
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
