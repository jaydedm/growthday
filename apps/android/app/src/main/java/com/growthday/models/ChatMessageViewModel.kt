package com.growthday.models

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.datastore.generated.model.ChatRoom
import com.growthday.services.api.GrowthDayAPI
import com.growthday.services.api.requests.listChatMessageByRoomIdAndCreatedAt
import com.growthday.services.api.requests.listChatRoomsByEntity
import com.growthday.services.api.requests.onChatMessageCreateSubscription
import com.growthday.services.api.requests.onChatRoomUpdateSubscription
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

class ChatMessageViewModel : ViewModel() {

    private val _list = MutableStateFlow<List<ChatMessage>>(emptyList())
    val list: StateFlow<List<ChatMessage>> = _list

    private val _isLoading = MutableStateFlow(true)
    val isLoading: StateFlow<Boolean> = _isLoading

    private var nextToken: String? = null
    var chatRoom: ChatRoom? = null
    private var selfPublicProfileId: String? = null
    var isModerator by mutableStateOf(false)
    var isBanned by mutableStateOf(false)

    private var onMessageCreateSubscriptionState by mutableStateOf(SubscriptionConnectionState.DISCONNECTED)
    private var onChatRoomUpdateSubscriptionState by mutableStateOf(SubscriptionConnectionState.DISCONNECTED)

    private var onMessageCreateSubscriptionJob: Job? = null
    private var onChatRoomUpdateSubscriptionJob: Job? = null

    fun getMessageList(selfPublicProfileId: String, parentId: String?) {
        if (parentId == null) return
        this.selfPublicProfileId = selfPublicProfileId

        viewModelScope.launch {
            val response = listChatRoomsByEntity(parentId)
            chatRoom = response?.firstOrNull()

            chatRoom?.let {
                isModerator = it.moderators?.contains(selfPublicProfileId) == true
                isBanned = it.bannedUsers?.contains(selfPublicProfileId) == true
            }

            chatRoom?.let { subscribeToMessageCreateEvents(it.id) }
            chatRoom?.let { subscribeToChatRoomUpdateEvents(it.id) }

            loadMoreMessages()
        }
    }

    fun loadMoreMessages() {
        val roomId = chatRoom?.id ?: return

        viewModelScope.launch {
            val messageResponse = listChatMessageByRoomIdAndCreatedAt(
                roomId = roomId,
                limit = 50,
                nextToken = nextToken
            )

            messageResponse?.let {
                _list.value = _list.value.toMutableList().apply { addAll(it.items) }
                nextToken = it.nextToken
                _isLoading.value = false
            }
        }
    }

    private fun subscribeToMessageCreateEvents(id: String) {
        if (onMessageCreateSubscriptionState != SubscriptionConnectionState.DISCONNECTED) return

        onMessageCreateSubscriptionJob?.cancel()
        onMessageCreateSubscriptionJob = viewModelScope.launch {
            GrowthDayAPI.subscribe(onChatMessageCreateSubscription(id))?.collect { event ->
                _list.value = _list.value.toMutableList().apply {
                    add(event.data)
                }
            }
            onMessageCreateSubscriptionState = SubscriptionConnectionState.CONNECTED
        }
    }

    private fun subscribeToChatRoomUpdateEvents(id: String) {
        if (onChatRoomUpdateSubscriptionState != SubscriptionConnectionState.DISCONNECTED) return

        onChatRoomUpdateSubscriptionJob?.cancel()
        onChatRoomUpdateSubscriptionJob = viewModelScope.launch {
            GrowthDayAPI.subscribe(onChatRoomUpdateSubscription(id))?.collect { event ->
                chatRoom = event.data
            }
            onChatRoomUpdateSubscriptionState = SubscriptionConnectionState.CONNECTED
        }
    }
}

enum class SubscriptionConnectionState {
    CONNECTED,
    DISCONNECTED
}
