package com.growthday.views.chat

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.material.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.KeyboardArrowDown
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.growthday.R
import com.growthday.models.AuthSessionModel
import com.growthday.models.ChatMessageViewModel
import kotlinx.coroutines.launch

@Composable
fun ChatListView(
    entityId: String,
    viewModel: ChatMessageViewModel = viewModel()
) {
    val messages by viewModel.list.collectAsState()
    val isLoading by viewModel.isLoading.collectAsState()
    var isLoadingOlderMessages by remember { mutableStateOf(false) }

    val listState = rememberLazyListState()
    val coroutineScope = rememberCoroutineScope()

    val isAtBottom by remember {
        derivedStateOf {
            listState.firstVisibleItemIndex == 0 && listState.firstVisibleItemScrollOffset == 0
        }
    }

    LaunchedEffect(Unit) {
        viewModel.getMessageList(
            selfPublicProfileId = AuthSessionModel.getUser().userId,
            parentId = entityId
        )
    }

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
                MessageItemView(message = message)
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
