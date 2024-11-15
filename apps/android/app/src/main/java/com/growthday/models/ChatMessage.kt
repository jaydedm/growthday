package com.growthday.models

import com.amplifyframework.core.model.Model
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.CdnImage
import com.amplifyframework.datastore.generated.model.MessagePinnedState
import com.amplifyframework.datastore.generated.model.MessageType
import com.amplifyframework.datastore.generated.model.UserProfileBadges

data class ChatMessage(
    val id: String,
    var content: String,
    val mediaPosition: Int,
    val metadata: String? = null,
    val type: MessageType,
    var messagePinnedState: MessagePinnedState? = null,
    val author: ChatMessageUserProfile? = null,
    val createdAt: Temporal.DateTime?,
    val updatedAt: Temporal.DateTime?,
    val owner: String,
) : Model

data class ChatMessageUserProfile(
    val owner: String? = null,
    val displayName: String? = null,
    val publicProfileId: String? = null,
    val profileImage: CdnImage? = null,
    val badges: UserProfileBadges?
) : Model
