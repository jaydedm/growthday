package com.growthday.models

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.datastore.generated.model.ChatRoom
import com.amplifyframework.datastore.generated.model.MessagePinnedState
import com.amplifyframework.datastore.generated.model.UserProfile
import com.growthday.domain.usecase.GetUserProfileUseCase
import com.growthday.services.DataDogService
import com.growthday.services.api.GrowthDayAPI
import com.growthday.services.api.requests.createChatMessage
import com.growthday.services.api.requests.deleteChatMessage
import com.growthday.services.api.requests.listChatMessageByRoomIdAndCreatedAt
import com.growthday.services.api.requests.listChatMessageByRoomIdAndPinnedState
import com.growthday.services.api.requests.listChatRoomsByEntity
import com.growthday.services.api.requests.onChatMessageCreateSubscription
import com.growthday.services.api.requests.onChatMessageDeleteSubscription
import com.growthday.services.api.requests.onChatMessageUpdateSubscription
import com.growthday.services.api.requests.onChatRoomUpdateSubscription
import com.growthday.services.api.requests.updateChatMessage
import com.growthday.services.api.requests.updateChatRoomBannedUsers
import com.growthday.services.api.response.Response
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class ChatMessageViewModel @Inject constructor(
    private val getUserProfileUseCase: GetUserProfileUseCase,
) : ViewModel() {

    private val _list = MutableStateFlow<List<ChatMessage>>(emptyList())
    val list: StateFlow<List<ChatMessage>> = _list

    private val _isLoading = MutableStateFlow(true)
    val isLoading: StateFlow<Boolean> = _isLoading

    private var nextToken: String? = ""
    var chatRoom: ChatRoom? = null
    var userProfile: UserProfile? = null
    var isModerator by mutableStateOf(false)
    var isBanned by mutableStateOf(false)
    var pinnedMessageList by mutableStateOf(emptyList<ChatMessage>())
    private val createdMessageIds = mutableSetOf<String>()

    private var onMessageCreateSubscriptionState by mutableStateOf(SubscriptionConnectionState.DISCONNECTED)
    private var onChatRoomUpdateSubscriptionState by mutableStateOf(SubscriptionConnectionState.DISCONNECTED)
    private var onMessageUpdateSubscriptionState by mutableStateOf(SubscriptionConnectionState.DISCONNECTED)
    private var onMessageDeleteSubscriptionState by mutableStateOf(SubscriptionConnectionState.DISCONNECTED)

    private var onMessageCreateSubscriptionJob: Job? = null
    private var onChatRoomUpdateSubscriptionJob: Job? = null
    private var onMessageUpdateSubscriptionJob: Job? = null
    private var onMessageDeleteSubscriptionJob: Job? = null

    fun getMessageList(parentId: String?) {
        if (parentId == null) return

        viewModelScope.launch {
            val response = listChatRoomsByEntity(parentId)
            chatRoom = response?.firstOrNull()

            getUserProfileUseCase.invoke().collect { event ->
                if (event is Response.Success) {
                    userProfile = event.data
                    val publicProfileId = userProfile?.publicProfileId

                    chatRoom?.let {
                        isModerator = it.moderators?.contains(publicProfileId.orEmpty()) == true
                        isBanned = it.bannedUsers?.contains(publicProfileId.orEmpty()) == true
                    }

                    chatRoom?.let { subscribeToMessageCreateEvents(it.id) }
                    chatRoom?.let { subscribeToChatRoomUpdateEvents(it.id) }
                    chatRoom?.let { subscribeToMessageUpdateEvents(it.id) }
                    chatRoom?.let { subscribeToMessageDeleteEvents(it.id) }

                    loadMoreMessages()
                    loadPinnedMessages()
                }
            }
        }
    }

    fun loadMoreMessages() {
        val roomId = chatRoom?.id ?: return

        if (nextToken == null) {
            _isLoading.value = false
            return
        }

        viewModelScope.launch {
            val messageResponse = listChatMessageByRoomIdAndCreatedAt(
                roomId = roomId,
                nextToken = if (nextToken.isNullOrEmpty()) null else nextToken
            )

            messageResponse?.let {
                _list.value = _list.value.toMutableList().apply { addAll(it.items) }
                nextToken = it.nextToken
                _isLoading.value = false
            } ?: run {
                nextToken = null
                _isLoading.value = false
            }
        }
    }

    private fun loadPinnedMessages() {
        val roomId = chatRoom?.id ?: return

        viewModelScope.launch {
            val messageResponse = listChatMessageByRoomIdAndPinnedState(
                roomId = roomId,
                limit = 50
            )

            messageResponse?.let {
                pinnedMessageList = pinnedMessageList.toMutableList().apply {
                    addAll(0, it.items)
                }
            }
        }
    }

    private fun subscribeToMessageCreateEvents(id: String) {
        if (onMessageCreateSubscriptionState != SubscriptionConnectionState.DISCONNECTED) return

        onMessageCreateSubscriptionJob?.cancel()
        onMessageCreateSubscriptionJob = viewModelScope.launch {
            GrowthDayAPI.subscribe(onChatMessageCreateSubscription(id))
                .catch { e ->
                    DataDogService.logException(
                        message = "ChatMessageViewModel - Failed to process Create subscription event",
                        throwable = e
                    )
                    onMessageCreateSubscriptionState = SubscriptionConnectionState.DISCONNECTED
                }
                .collect { event ->
                    val message = event.data

                    if (createdMessageIds.contains(message.id)) {
                        createdMessageIds.remove(message.id)
                    } else {
                        _list.value = _list.value.toMutableList().apply {
                            add(0, message)
                        }
                    }

                    pinnedMessageList = pinnedMessageList.toMutableList().apply {
                        if (message.pinnedState == MessagePinnedState.PINNED) {
                            add(0, message)
                        } else {
                            removeIf { it.id == message.id }
                        }
                    }
                }
            onMessageCreateSubscriptionState = SubscriptionConnectionState.CONNECTED
        }
    }

    private fun subscribeToChatRoomUpdateEvents(id: String) {
        if (onChatRoomUpdateSubscriptionState != SubscriptionConnectionState.DISCONNECTED) return

        onChatRoomUpdateSubscriptionJob?.cancel()
        onChatRoomUpdateSubscriptionJob = viewModelScope.launch {
            GrowthDayAPI.subscribe(onChatRoomUpdateSubscription(id))
                .catch { e ->
                    DataDogService.logException(
                        message = "ChatMessageViewModel - Failed to process Update subscription event",
                        throwable = e
                    )
                    onChatRoomUpdateSubscriptionState = SubscriptionConnectionState.DISCONNECTED
                }
                .collect { event ->
                    chatRoom = event.data
                }
            onChatRoomUpdateSubscriptionState = SubscriptionConnectionState.CONNECTED
        }
    }

    private fun subscribeToMessageUpdateEvents(id: String) {
        if (onMessageUpdateSubscriptionState != SubscriptionConnectionState.DISCONNECTED) return

        onMessageUpdateSubscriptionJob?.cancel()
        onMessageUpdateSubscriptionJob = viewModelScope.launch {
            GrowthDayAPI.subscribe(onChatMessageUpdateSubscription(id))
                .catch { e ->
                    DataDogService.logException(
                        message = "ChatMessageViewModel - Failed to process Update subscription event",
                        throwable = e
                    )
                    onMessageUpdateSubscriptionState = SubscriptionConnectionState.DISCONNECTED
                }
                .collect { event ->
                    val message = event.data
                    val isUnpinOnly = pinnedMessageList.any { it.id == message.id } ||
                        message.pinnedState == MessagePinnedState.UNPINNED

                    pinnedMessageList = pinnedMessageList.toMutableList().apply {
                        if (isUnpinOnly) {
                            remove(message)
                        } else if (message.pinnedState == MessagePinnedState.PINNED) {
                            add(message)
                        }
                    }

                    if (isUnpinOnly) return@collect

                    _list.value = _list.value.toMutableList().apply {
                        val index = indexOfFirst { it.id == message.id }
                        if (index >= 0) {
                            this[index] = message
                        }
                    }
                }
            onMessageUpdateSubscriptionState = SubscriptionConnectionState.CONNECTED
        }
    }

    private fun subscribeToMessageDeleteEvents(id: String) {
        if (onMessageDeleteSubscriptionState != SubscriptionConnectionState.DISCONNECTED) return

        onMessageDeleteSubscriptionJob?.cancel()
        onMessageDeleteSubscriptionJob = viewModelScope.launch {
            GrowthDayAPI.subscribe(onChatMessageDeleteSubscription(id))
                .catch { e ->
                    DataDogService.logException(
                        message = "ChatMessageViewModel - Failed to process Delete subscription event",
                        throwable = e
                    )
                    onMessageDeleteSubscriptionState = SubscriptionConnectionState.DISCONNECTED
                }
                .collect { event ->
                    val message = event.data

                    _list.value = _list.value.toMutableList().apply {
                        val index = indexOfFirst { it.id == message.id }
                        if (index >= 0) {
                            removeAt(index)
                        }
                    }
                }
            onMessageDeleteSubscriptionState = SubscriptionConnectionState.CONNECTED
        }
    }

    fun deleteMessage(message: ChatMessage) {
        viewModelScope.launch {
            val response = deleteChatMessage(message.id)
            response?.let {
                _list.value = _list.value.toMutableList().apply {
                    removeIf { it.id == message.id }
                }
            }
        }
    }

    fun editMessage(message: ChatMessage) {
        viewModelScope.launch {
            val response =
                updateChatMessage(message.id, message.content, message.pinnedState)
            response?.let {
                _list.value = _list.value.toMutableList().apply {
                    val index = indexOfFirst { it.id == message.id }
                    if (index >= 0) {
                        this[index].content = it.content
                        this[index].pinnedState = it.pinnedState
                    }
                }
            }
        }
    }

    fun create(content: String) {
        val roomId = chatRoom?.id ?: return
        viewModelScope.launch {
            val response = createChatMessage(content = content, roomId = roomId)
            response?.let {
                createdMessageIds.add(it.id)
                _list.value = _list.value.toMutableList().apply { add(0, it) }
            }
        }
    }

    fun banUser(profileId: String) {
        val roomId = chatRoom?.id ?: return
        val bannedUsers = chatRoom?.bannedUsers?.toMutableList() ?: mutableListOf()
        bannedUsers.add(profileId)
        viewModelScope.launch {
            val response = updateChatRoomBannedUsers(
                id = roomId,
                bannedUsers = bannedUsers
            )
            response?.let {
                chatRoom = it
            }
        }
    }
}

enum class SubscriptionConnectionState {
    CONNECTED,
    DISCONNECTED
}
