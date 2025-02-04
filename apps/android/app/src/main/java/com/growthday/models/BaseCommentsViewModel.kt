package com.growthday.models

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.datastore.generated.model.CommentParentType
import com.amplifyframework.datastore.generated.model.CommentType
import com.growthday.services.DataDogService
import com.growthday.services.api.GrowthDayAPI
import com.growthday.services.api.requests.createCommentLike
import com.growthday.services.api.requests.deleteCommentById
import com.growthday.services.api.requests.deleteCommentLike
import com.growthday.services.api.requests.listCommentsForEntity
import com.growthday.services.api.requests.onCommentDeleteSubscription
import com.growthday.services.api.requests.onCommentUpdateSubscription
import com.growthday.services.api.requests.onCreateSubscription
import com.growthday.services.api.requests.removeCdnImage
import com.growthday.services.api.requests.updateComment
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.launch
import kotlin.math.max

abstract class BaseCommentsViewModel : ViewModel() {

    protected val _comments = MutableStateFlow<List<CommentItem>>(emptyList())
    val comments: StateFlow<List<CommentItem>> = _comments

    protected val _isLoading = MutableStateFlow(true)
    val isLoading: StateFlow<Boolean> = _isLoading

    protected var nextToken: String? = ""
    protected var parentId: String? = null
    protected var threadId: String? = null

    private var onCreateSubscriptionState by mutableStateOf(SubscriptionConnectionState.DISCONNECTED)
    private var onUpdateSubscriptionState by mutableStateOf(SubscriptionConnectionState.DISCONNECTED)
    private var onDeleteSubscriptionState by mutableStateOf(SubscriptionConnectionState.DISCONNECTED)

    private var onCreateSubscriptionJob: Job? = null
    private var onUpdateSubscriptionJob: Job? = null
    private var onDeleteSubscriptionJob: Job? = null

    open fun getCommentsList(parentId: String, threadId: String) {
        if (parentId != this.parentId && threadId != this.threadId) {
            _comments.value = emptyList()
        }
        this.parentId = parentId
        this.threadId = threadId

        fetchComments(parentId, threadId)
        subscribeToCommentCreateEvents(threadId)
        subscribeToCommentUpdateEvents(threadId)
        subscribeToCommentDeleteEvents(threadId)
    }

    fun loadMoreComments() {
        val id = parentId ?: return
        val thread = threadId ?: return

        if (nextToken == null) {
            _isLoading.value = false
            return
        }

        fetchComments(id, thread)
    }

    private fun fetchComments(
        id: String,
        thread: String,
    ) {
        viewModelScope.launch {
            val response = listCommentsForEntity(
                parentId = id,
                threadId = thread,
                nextToken = if (nextToken.isNullOrEmpty()) null else nextToken
            )
            response?.let {
                _comments.value =
                    _comments.value.toMutableList().apply { addAll(it.items) }.distinctBy { it.id }
                nextToken = it.nextToken
                _isLoading.value = false
            } ?: run {
                nextToken = null
                _isLoading.value = false
            }
        }
    }

    private fun subscribeToCommentCreateEvents(threadId: String) {
        if (onCreateSubscriptionState != SubscriptionConnectionState.DISCONNECTED) return

        onCreateSubscriptionJob?.cancel()
        onCreateSubscriptionJob = viewModelScope.launch {
            GrowthDayAPI.subscribe(onCreateSubscription(threadId))
                .catch { e ->
                    DataDogService.logException(
                        message = "BaseCommentsViewModel - Failed to process Create subscription event",
                        throwable = e
                    )
                    onCreateSubscriptionState = SubscriptionConnectionState.DISCONNECTED
                }
                .collect { event ->
                    val comment = event.data
                    _comments.value = _comments.value.toMutableList().apply {
                        add(0, comment)
                    }
                }
            onCreateSubscriptionState = SubscriptionConnectionState.CONNECTED
        }
    }

    private fun subscribeToCommentUpdateEvents(threadId: String) {
        if (onUpdateSubscriptionState != SubscriptionConnectionState.DISCONNECTED) return

        onUpdateSubscriptionJob?.cancel()
        onUpdateSubscriptionJob = viewModelScope.launch {
            GrowthDayAPI.subscribe(onCommentUpdateSubscription(threadId))
                .catch { e ->
                    DataDogService.logException(
                        message = "BaseCommentsViewModel - Failed to process Update subscription event",
                        throwable = e
                    )
                    onUpdateSubscriptionState = SubscriptionConnectionState.DISCONNECTED
                }
                .collect { event ->
                    val updatedComment = event.data
                    _comments.value = _comments.value.toMutableList().apply {
                        val index = indexOfFirst { it.id == updatedComment.id }
                        if (index >= 0) {
                            this[index] = this[index].copy(
                                content = updatedComment.content,
                                likesCount = updatedComment.likesCount,
                                commentsCount = updatedComment.commentsCount,
                                pinnedState = updatedComment.pinnedState,
                                images = updatedComment.images
                            )
                        }
                    }
                }
            onUpdateSubscriptionState = SubscriptionConnectionState.CONNECTED
        }
    }

    private fun subscribeToCommentDeleteEvents(threadId: String) {
        if (onDeleteSubscriptionState != SubscriptionConnectionState.DISCONNECTED) return

        onDeleteSubscriptionJob?.cancel()
        onDeleteSubscriptionJob = viewModelScope.launch {
            GrowthDayAPI.subscribe(onCommentDeleteSubscription(threadId))
                .catch { e ->
                    DataDogService.logException(
                        message = "BaseCommentsViewModel - Failed to process Delete subscription event",
                        throwable = e
                    )
                    onDeleteSubscriptionState = SubscriptionConnectionState.DISCONNECTED
                }
                .collect { event ->
                    val deletedComment = event.data
                    _comments.value = _comments.value.filterNot { it.id == deletedComment.id }
                }
            onDeleteSubscriptionState = SubscriptionConnectionState.CONNECTED
        }
    }

    fun createComment(
        content: String,
        imageInputs: List<ImageInput>,
        commentType: CommentType,
        parentType: CommentParentType,
    ) {
        parentId?.let { id ->
            viewModelScope.launch {
                com.growthday.services.api.requests.createComment(
                    content = "<p>$content</p>",
                    parentId = id,
                    threadId = threadId!!,
                    imageInputs = imageInputs,
                    commentType = commentType,
                    parentType = parentType
                )
            }
        }
    }

    fun deleteComment(commentId: String) {
        viewModelScope.launch {
            val response = deleteCommentById(commentId)
            response?.let {
                _comments.value = _comments.value.toMutableList().apply {
                    removeIf { it.id == commentId }
                }
            }
        }
    }

    fun editComment(comment: CommentItem) {
        viewModelScope.launch {
            updateComment(
                id = comment.id,
                content = "<p>${comment.content}</p>",
                imageInputs = comment.images
            )
        }
    }

    fun deleteImage(comment: CommentItem) {
        viewModelScope.launch {
            comment.images?.firstOrNull()?.cdnId?.let { cdnId ->
                removeCdnImage(cdnId)?.let {
                    editComment(comment.copy(images = emptyList()))
                }
            }
        }
    }

    fun likeComment(comment: CommentItem) {
        viewModelScope.launch {
            val response = createCommentLike(
                commentId = comment.id,
                threadId = comment.threadId
            )
            response?.let {
                _comments.value = _comments.value.map {
                    if (it.id == comment.id) {
                        it.copy(likesCount = (it.likesCount ?: 0) + 1)
                    } else {
                        it
                    }
                }
            }
        }
    }

    fun unlikeComment(commentId: String) {
        viewModelScope.launch {
            val response = deleteCommentLike(commentId)
            response?.let {
                _comments.value = _comments.value.map {
                    if (it.id == commentId) {
                        it.copy(likesCount = max((it.likesCount ?: 0) - 1, 0))
                    } else {
                        it
                    }
                }
            }
        }
    }

    fun resetState() {
        _comments.value = emptyList()
        _isLoading.value = true
        nextToken = ""
        parentId = null
        threadId = null

        onCreateSubscriptionJob?.cancel()
        onCreateSubscriptionJob = null
        onCreateSubscriptionState = SubscriptionConnectionState.DISCONNECTED

        onUpdateSubscriptionJob?.cancel()
        onUpdateSubscriptionJob = null
        onUpdateSubscriptionState = SubscriptionConnectionState.DISCONNECTED

        onDeleteSubscriptionJob?.cancel()
        onDeleteSubscriptionJob = null
        onDeleteSubscriptionState = SubscriptionConnectionState.DISCONNECTED
    }
}
