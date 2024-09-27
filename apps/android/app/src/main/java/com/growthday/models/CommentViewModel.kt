package com.growthday.models

import android.util.Log
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.api.ApiException
import com.amplifyframework.datastore.generated.model.Comment
import com.amplifyframework.datastore.generated.model.CommentParentType
import com.amplifyframework.datastore.generated.model.CommentType
import com.amplifyframework.kotlin.core.Amplify
import com.growthday.services.api.requests.CommentRequests
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.FlowPreview
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.launch

private const val TAG = "CommentsViewModel"

class CommentViewModel : ViewModel() {
    private val _comments = MutableStateFlow<List<Comment>>(emptyList())
    val comments: StateFlow<List<Comment>> = _comments

    private val _isLoading = MutableStateFlow(false)
    val isLoading: StateFlow<Boolean> = _isLoading

    private var isFirstLoad = true

    private var onCreateSubscription: Job? = null

    fun getCommentList(parentId: String) {
        viewModelScope.launch {
            if (isFirstLoad) {
                _isLoading.value = true
            }

            try {
                CommentRequests.listCommentsByType(CommentType.COMMENT, parentId)?.let { comments ->
                    _comments.value = comments.toMutableList()
                }
            } finally {
                if (isFirstLoad) {
                    _isLoading.value = false
                    isFirstLoad = false
                }
            }
        }
    }

    @OptIn(ExperimentalCoroutinesApi::class, FlowPreview::class)
    fun subscribe(parentId: String) {
        onCreateSubscription?.cancel()

        onCreateSubscription = viewModelScope.launch {
            val req = CommentRequests.onCreate(parentId)
            try {
                Amplify.API.subscribe(req)
                    .catch { error ->
                        Log.e(TAG, "Failed to process Subscription event", error)
                    }
                    .collect { response ->
                        val newComment = response.data
                        newComment?.let { comment ->
                            if (_comments.value.none {
                                    it.createdAt == comment.createdAt && it.content == comment.content
                                }) {
                                _comments.value += comment
                            }
                        }
                    }
            } catch (notEstablished: ApiException) {
                Log.e(TAG, "Subscription not established", notEstablished)
            } catch (e: NullPointerException) {
                Log.e(TAG, "NullPointerException", e)
            } catch (e: Exception) {
                Log.e(TAG, "Unknown Exception", e)
            }
        }
    }

    fun create(content: String, parentId: String, parentType: CommentParentType) {
        viewModelScope.launch {
            val htmlContent = "<p>${content}</p>"
            CommentRequests.create(htmlContent, parentId, parentType)
        }
    }

    override fun onCleared() {
        super.onCleared()
        onCreateSubscription?.cancel()
    }
}
