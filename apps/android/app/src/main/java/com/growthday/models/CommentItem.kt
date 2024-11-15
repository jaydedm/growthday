package com.growthday.models

import com.amplifyframework.core.model.Model
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.CdnImage
import com.amplifyframework.datastore.generated.model.CommentLike
import com.amplifyframework.datastore.generated.model.CommentParentType
import com.amplifyframework.datastore.generated.model.CommentPinnedState
import com.amplifyframework.datastore.generated.model.CommentType
import com.amplifyframework.datastore.generated.model.CommentVisibility
import com.amplifyframework.datastore.generated.model.UserProfileBadges

data class CommentItem(
    val id: String,
    var content: String,
    var visibility: CommentVisibility,
    var threadId: String,
    var parentId: String?,
    var parentType: CommentParentType?,
    var type: CommentType?,
    var pinnedState: CommentPinnedState?,
    var version: Int?,
    var images: List<CdnImage?>?,
    var author: CommentItemUserProfile?,
    var createdAt: Temporal.DateTime,
    var updatedAt: Temporal.DateTime?,
    var replies: List<CommentItem>?,
    var likesCount: Int?,
    var likes: List<CommentLike>?,
    var commentsCount: Int?,
) : Model

data class CommentItemUserProfile(
    val owner: String?,
    val displayName: String?,
    val publicProfileId: String?,
    val profileImage: CdnImage?,
    val badges: UserProfileBadges?
) : Model
