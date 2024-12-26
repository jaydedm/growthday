package com.growthday.views.comments

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.lifecycle.viewmodel.compose.viewModel
import com.amplifyframework.datastore.generated.model.CommentParentType
import com.amplifyframework.datastore.generated.model.CommentType
import com.growthday.enums.Entitlement
import com.growthday.models.RepliesViewModel
import com.growthday.utils.HideMiniPlayer

@Composable
fun RepliesListView(
    parentId: String,
    threadId: String,
    showImagePicker: Boolean,
    profileId: String,
    avatar: String,
    viewModel: RepliesViewModel = viewModel(),
    navigateToPublicProfile: (String) -> Unit
) {
    val comments by viewModel.comments.collectAsState()
    var shouldDisplayLoadingIndicator by remember { mutableStateOf(true) }
    val isLoading by viewModel.isLoading.collectAsState()
    var isLoadingOlderComments by remember { mutableStateOf(false) }

    val coroutineScope = rememberCoroutineScope()
    val listState = rememberLazyListState()

    HideMiniPlayer()

    val isAtBottom by remember {
        derivedStateOf {
            listState.firstVisibleItemIndex == 0 && listState.firstVisibleItemScrollOffset == 0
        }
    }

    DisposableEffect(Unit) {
        onDispose {
            viewModel.resetState()
        }
    }

    LaunchedEffect(isLoading) {
        if (!isLoading) {
            shouldDisplayLoadingIndicator = false
        }
    }

    LaunchedEffect(Unit) {
        viewModel.getCommentsList(parentId, threadId)
    }

    CommentContent(
        threadId = threadId,
        isLoading = shouldDisplayLoadingIndicator,
        showImagePicker = showImagePicker,
        requiredEntitlements = Entitlement.baseSubscription,
        coroutineScope = coroutineScope,
        listState = listState,
        comments = comments.filter { it.type == CommentType.REPLY },
        navigateToPublicProfile = navigateToPublicProfile,
        isAtBottom = isAtBottom,
        profileAvatar = avatar,
        profileId = profileId,
        verticalArrangement = Arrangement.Top,
        onCreateComment = { comment, images ->
            viewModel.createComment(
                content = comment,
                imageInputs = images,
                commentType = CommentType.REPLY,
                parentType = CommentParentType.COMMENT
            )
        },
        onDeleteComment = viewModel::deleteComment,
        onDeleteImage = viewModel::deleteImage,
        onEditComment = viewModel::editComment,
        onLikeComment = viewModel::likeComment,
        onUnLikeComment = viewModel::unlikeComment,
        loadMore = {
            isLoadingOlderComments = true
            viewModel.loadMoreComments()
            isLoadingOlderComments = false
        },
        showReplies = false
    )
}

