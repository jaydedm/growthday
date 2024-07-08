package com.growthday.growthday.models

import android.util.Log
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.api.ApiException
import com.amplifyframework.datastore.generated.model.Comment
import com.amplifyframework.datastore.generated.model.CommentParentType
import com.amplifyframework.datastore.generated.model.CommentType
import com.amplifyframework.kotlin.core.Amplify
import com.growthday.growthday.services.api.mutations.createComment
import com.growthday.growthday.services.api.queries.listCommentsByType
import com.growthday.growthday.services.api.subscriptions.CommentSubscriptions
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.FlowPreview
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.launch

class CommentViewModel : ViewModel() {
    private val _comments = MutableStateFlow<List<Comment>?>(null)
    val comments: StateFlow<List<Comment>?> = _comments
    private var onCreateSubscription: Job? = null

    fun getCommentList(parentId: String) {
        viewModelScope.launch {
            listCommentsByType(CommentType.COMMENT, parentId).let { comments ->
                _comments.value = comments?.toMutableList()
            }
        }
    }

    @OptIn(ExperimentalCoroutinesApi::class, FlowPreview::class)
    fun subscribe(parentId: String) {
        onCreateSubscription = viewModelScope.launch {
            val req = CommentSubscriptions.onCreate(parentId)
            println("subscribe")
            try {
                Amplify.API.subscribe(req)
                    .catch { Log.e("CommentViewModel", "Failed to process Subscription event", it) }
                    .collect { comment ->
                        _comments.value = _comments.value.orEmpty() + comment.data
                    }
            } catch (notEstablished: ApiException) {
                Log.e("ApiQuickStart", "Subscription not established", notEstablished)
            }
        }
    }

    fun create(content: String, parentId: String, parentType: CommentParentType) {
        viewModelScope.launch {
            createComment(content, parentId, parentType)
        }
    }

    override fun onCleared() {
        super.onCleared()
        onCreateSubscription?.cancel()
    }
}
