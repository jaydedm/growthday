package com.growthday.models

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.datastore.generated.model.CommentType
import com.growthday.services.api.GrowthDayAPI
import com.growthday.services.api.requests.createComment
import com.growthday.services.api.requests.listCommentsByType
import com.growthday.services.api.requests.onCreateSubscription
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

class CommentViewModel : ViewModel() {
    private val _comments = MutableStateFlow<List<CommentItem>>(emptyList())
    val comments: StateFlow<List<CommentItem>> = _comments

    private val _isLoading = MutableStateFlow(false)
    val isLoading: StateFlow<Boolean> = _isLoading

    private var isFirstLoad = true

    private var onCreateSubscriptionState by mutableStateOf(SubscriptionConnectionState.DISCONNECTED)
    private var onCreateSubscription: Job? = null

    fun getCommentList(parentId: String) {
        viewModelScope.launch {
            if (isFirstLoad) {
                _isLoading.value = true
            }

            try {
                listCommentsByType(CommentType.COMMENT, parentId)?.let { comments ->
                    _comments.value = comments.toMutableList()
                }
            } finally {
                if (isFirstLoad) {
                    _isLoading.value = false
                    isFirstLoad = false
                }
            }

            subscribe(parentId)
        }
    }

    private fun subscribe(parentId: String) {
        if (onCreateSubscriptionState != SubscriptionConnectionState.DISCONNECTED) return

        onCreateSubscription?.cancel()
        onCreateSubscription = viewModelScope.launch {
            GrowthDayAPI.subscribe(onCreateSubscription(parentId))?.collect { event ->
                _comments.value = _comments.value.toMutableList().apply {
                    add(event.data)
                }
            }
            onCreateSubscriptionState = SubscriptionConnectionState.CONNECTED
        }
    }

    fun create(content: String, parentId: String) {
        viewModelScope.launch {
            createComment(
                content = "<p>${content}</p>",
                parentId = parentId,
                threadId = parentId
            )
        }
    }

    enum class SubscriptionConnectionState {
        CONNECTED,
        DISCONNECTED
    }
}
