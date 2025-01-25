package com.growthday.views.comments

import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.hilt.navigation.compose.hiltViewModel
import com.amplifyframework.datastore.generated.model.CommentParentType
import com.amplifyframework.datastore.generated.model.CommentType
import com.growthday.enums.Entitlement
import com.growthday.models.ChpcCommentViewModel
import com.growthday.models.state.CommentState

@Composable
fun ChpcCommentListView(
    parentId: String,
    threadId: String,
    showImagePicker: Boolean,
    commentParentType: CommentParentType = CommentParentType.ENTITY,
    modifier: Modifier = Modifier,
    viewModel: ChpcCommentViewModel = hiltViewModel(),
    navigateToPublicProfile: (String) -> Unit,
) {
    val state by viewModel.state.collectAsState()
    val comments by viewModel.comments.collectAsState()
    var shouldDisplayLoadingIndicator by remember { mutableStateOf(true) }
    val isLoading by viewModel.isLoading.collectAsState()
    var isLoadingOlderComments by remember { mutableStateOf(false) }

    val coroutineScope = rememberCoroutineScope()
    val listState = rememberLazyListState()

    val isAtBottom by remember {
        derivedStateOf {
            listState.firstVisibleItemIndex == 0 && listState.firstVisibleItemScrollOffset == 0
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

    when (val data = state) {
        is CommentState.Data -> {
            CommentContent(
                threadId = threadId,
                isLoading = shouldDisplayLoadingIndicator,
                requiredEntitlements = Entitlement.anyChpc,
                showImagePicker = showImagePicker,
                coroutineScope = coroutineScope,
                listState = listState,
                comments = comments.filter { it.type == CommentType.COMMENT },
                navigateToPublicProfile = navigateToPublicProfile,
                isAtBottom = isAtBottom,
                profileAvatar = data.profileAvatar,
                profileId = data.selfPublicProfileId,
                onCreateComment = { content, images ->
                    viewModel.createComment(
                        content = content,
                        imageInputs = images,
                        commentType = CommentType.COMMENT,
                        parentType = commentParentType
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
                showReplies = true,
                modifier = modifier
            )
        }

        else -> {}
    }
}

