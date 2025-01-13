package com.growthday.models

import com.amplifyframework.datastore.generated.model.CommunityItem

data class FeedItem(
    val communityItem: CommunityItem?,
    val isLiked: Boolean?
)
