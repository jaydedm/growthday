package com.growthday.models

import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.Asset
import com.amplifyframework.datastore.generated.model.AssetType
import com.amplifyframework.datastore.generated.model.EntityImage
import com.amplifyframework.datastore.generated.model.EntityLiveState
import com.growthday.styles.DayBreak
import com.growthday.styles.Error400
import com.growthday.utils.isToday

data class Meetup(
    val title: String?,
    val description: String?,
    val slugId: String,
    val startTime: Temporal.DateTime?,
    val duration: Int?,
    val images: List<EntityImage>?,
    val authorPublicProfileId: String,
    val liveState: EntityLiveState?,
    val assets: List<Asset>? = null,
) {
    fun getLiveRoomUrl() = this.assets?.find { it.assetType == AssetType.LIVE_ROOM_URL }?.locator

    fun getImageUrl(): String? = images?.firstOrNull()?.url

    fun getDateColor() = when {
        hasStarted() -> Error400
        isToday(startTime) -> DayBreak
        else -> null
    }

    fun hasStarted() = liveState == EntityLiveState.LIVE

    fun getShareUrl(): String = "https://app.growthday.com/meetups/$slugId"
}

