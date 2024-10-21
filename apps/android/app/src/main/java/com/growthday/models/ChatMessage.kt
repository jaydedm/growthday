package com.growthday.models

import com.amplifyframework.core.model.Model
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.MessagePinnedState
import com.amplifyframework.datastore.generated.model.MessageType
import com.amplifyframework.datastore.generated.model.UserProfileImage

data class ChatMessage(
    val id: String,
    var content: String,
    var mediaPosition: Int,
    var metadata: String? = null,
    var type: MessageType,
    var messagePinnedState: MessagePinnedState? = null,
    var author: ChatMessageUserProfile? = null,
    val createdAt: Temporal.DateTime?,
    val updatedAt: Temporal.DateTime?,
    val owner: String,
) : Model

data class ChatMessageUserProfile(
    var owner: String? = null,
    var displayName: String? = null,
    var publicProfileId: String? = null,
    var profileImage: UserProfileImage? = null,
)
