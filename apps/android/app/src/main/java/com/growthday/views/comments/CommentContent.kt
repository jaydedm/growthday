package com.growthday.views.comments

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.KeyboardArrowDown
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.growthday.LocalAuthSession
import com.growthday.R
import com.growthday.enums.Entitlement
import com.growthday.models.CommentItem
import com.growthday.models.ImageInput
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.launch

@Composable
@OptIn(ExperimentalMaterial3Api::class)
fun CommentContent(
    threadId: String,
    isLoading: Boolean,
    requiredEntitlements: List<Entitlement>,
    showImagePicker: Boolean,
    coroutineScope: CoroutineScope,
    listState: LazyListState,
    comments: List<CommentItem>,
    navigateToPublicProfile: (String) -> Unit,
    isAtBottom: Boolean,
    profileAvatar: String,
    profileId: String,
    onCreateComment: (String, List<ImageInput>) -> Unit,
    onDeleteComment: (String) -> Unit,
    onDeleteImage: (CommentItem) -> Unit,
    onEditComment: (CommentItem) -> Unit,
    onLikeComment: (CommentItem) -> Unit,
    onUnLikeComment: (String) -> Unit,
    loadMore: () -> Unit,
    showReplies: Boolean,
    verticalArrangement: Arrangement.Vertical = Arrangement.Bottom,
    modifier: Modifier = Modifier,
) {
    val authSession = LocalAuthSession.current
    val isUserModerator by authSession.isUserModerator.observeAsState(false)
    var selectedCommentForEditState by remember { mutableStateOf<CommentItem?>(null) }
    var selectedCommentForReplyState by remember { mutableStateOf<String?>(null) }
    var commentTextState by remember { mutableStateOf("") }
    var imageInputsState by remember { mutableStateOf(emptyList<ImageInput>()) }

    Scaffold(
        modifier = modifier
            .fillMaxHeight(fraction = 0.95f)
            .fillMaxWidth(),
        bottomBar = {
            if (!isLoading && selectedCommentForEditState == null) {
                CommentMessageInput(
                    commentText = commentTextState,
                    requiredEntitlements = requiredEntitlements,
                    onImageInputsAdded = { imageInputsState = it },
                    onCommentTextChanged = { commentTextState = it },
                    profileAvatar = profileAvatar,
                    showImagePicker = showImagePicker,
                    onSend = {
                        onCreateComment(commentTextState, imageInputsState)
                        commentTextState = ""
                        imageInputsState = emptyList()
                        coroutineScope.launch {
                            listState.animateScrollToItem(0)
                        }
                    }
                )
            }
        }
    ) { innerPadding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(bottom = innerPadding.calculateBottomPadding())
        ) {
            Column(modifier = Modifier.fillMaxSize()) {
                if (isLoading) {
                    CircularProgressIndicator(modifier = Modifier.align(Alignment.CenterHorizontally))
                } else {
                    LazyColumn(
                        state = listState,
                        reverseLayout = true,
                        verticalArrangement = verticalArrangement,
                        modifier = Modifier
                            .weight(1f)
                            .padding(horizontal = 16.dp)
                    ) {
                        itemsIndexed(comments) { index, comment ->
                            var showCommentActions by remember { mutableStateOf(false) }
                            CommentItemView(
                                comment = comment,
                                navigateToPublicProfile = navigateToPublicProfile,
                                onLongPress = {
                                    showCommentActions = true
                                },
                                onReplySelected = {
                                    selectedCommentForReplyState = it
                                },
                                onLikeComment = onLikeComment,
                                onUnLikeComment = onUnLikeComment,
                                showReplies = showReplies
                            ).apply {
                                if (index == comments.size - 3) {
                                    coroutineScope.launch {
                                        loadMore()
                                    }
                                }
                            }

                            Spacer(modifier = Modifier.height(8.dp))

                            CommentMessageActions(
                                profileId = profileId,
                                expanded = showCommentActions,
                                comment = comment,
                                isUserModerator = isUserModerator,
                                onDismiss = { showCommentActions = false },
                                onEdit = {
                                    showCommentActions = false
                                    selectedCommentForEditState = comment
                                },
                                onDelete = {
                                    showCommentActions = false
                                    onDeleteComment(comment.id)
                                },
                                onRemoveImage = {
                                    showCommentActions = false
                                    onDeleteImage(comment)
                                }
                            )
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

            LaunchedEffect(comments.size) {
                if (comments.isNotEmpty() && isAtBottom) {
                    listState.animateScrollToItem(0)
                }
            }
        }

        selectedCommentForEditState?.let {
            ModalBottomSheet(
                onDismissRequest = { selectedCommentForEditState = null },
                dragHandle = {},
                sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
            ) {
                EditCommentModal(
                    editedText = it.content.replace(Regex("<.*?>"), ""),
                    onSave = { newMessage ->
                        saveEditedComment(
                            comment = it,
                            editedCommentText = newMessage,
                            hideSheet = {
                                coroutineScope.launch {
                                    selectedCommentForEditState = null
                                }
                            },
                            onEditComment = onEditComment
                        )
                    }
                )
            }
        }

        selectedCommentForReplyState?.let {
            ModalBottomSheet(
                containerColor = MaterialTheme.colorScheme.background,
                onDismissRequest = { selectedCommentForReplyState = null },
                dragHandle = {},
                sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
            ) {
                RepliesBottomSheet(
                    profileId = profileId,
                    profileAvatar = profileAvatar,
                    id = it,
                    threadId = threadId,
                    showImagePicker = showImagePicker,
                    openPublicProfile = navigateToPublicProfile
                )
            }
        }
    }
}

@Composable
private fun RepliesBottomSheet(
    profileId: String,
    profileAvatar: String,
    id: String,
    threadId: String,
    showImagePicker: Boolean,
    openPublicProfile: (String) -> Unit,
) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier.fillMaxWidth()
    ) {
        Text(
            text = stringResource(R.string.replies),
            style = typography(textVariant = TextVariant.Heading5),
            modifier = Modifier.padding(16.dp)
        )

        RepliesListView(
            parentId = id,
            threadId = threadId,
            showImagePicker = showImagePicker,
            profileId = profileId,
            avatar = profileAvatar,
            navigateToPublicProfile = {
                openPublicProfile(it)
            }
        )
    }
}

private fun saveEditedComment(
    comment: CommentItem?,
    editedCommentText: String,
    hideSheet: () -> Unit,
    onEditComment: (CommentItem) -> Unit,
) {
    comment?.let {
        onEditComment(it.copy(content = editedCommentText))
        hideSheet()
    }
}
