package com.growthday.models

import android.net.Uri
import android.os.Bundle
import androidx.media3.common.MediaItem
import com.amplifyframework.core.model.Model
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.Asset
import com.amplifyframework.datastore.generated.model.EntityImage
import com.amplifyframework.datastore.generated.model.EntityLiveState
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.EntityVisibility
import com.growthday.extensions.ActionContext
import com.growthday.extensions.asMediaItem
import com.growthday.utils.formattedAsDateAndTime
import com.growthday.utils.formattedAsHMM
import com.growthday.utils.toFoundationDate
import com.growthday.views.player.MediaPlayerUIState
import com.growthday.views.player.PlayerMode
import java.util.Calendar

data class Event(
    var visibility: EntityVisibility? = null,
    var id: String = "",
    var title: String = "",
    var requiredEntitlements: List<String> = emptyList(),
    var description: String? = null,
    var entityType: EntityType,
    var images: List<EntityImage?>? = null,
    var rootEntityId: String? = null,
    var assets: List<Asset>? = null,
    var startTime: Temporal.DateTime? = null,
    var validUntil: Temporal.DateTime? = null,
    var liveState: EntityLiveState? = null,
    var duration: Double? = null,
    var redirectId: String? = null,
    var playbackPercentage: Double? = 0.0,
) : Model {

    val shareUrl: String
        get() = "https://app.growthday.com/learn/events/$id"

    val formattedTime: String
        get() {
            val startDate = startTime?.toFoundationDate() ?: return ""
            val startTimeString = startTime?.formattedAsDateAndTime ?: ""

            return duration?.let {
                val endDate = Calendar.getInstance().apply {
                    time = startDate
                    add(Calendar.MINUTE, it.toInt())
                }.formattedAsHMM()

                val date = "$startTimeString - $endDate"
                date.replace("PM", "pm").replace("AM", "am")
            } ?: startTimeString
        }

    fun act(context: ActionContext) {
        context.playerModel?.stop()
        MediaPlayerUIState.mode.postValue(PlayerMode.PortraitFull)
        MediaPlayerUIState.isVisible.postValue(true)
        getMediaItem()?.let {
            context.playerModel?.initialize()
            context.playerModel?.add(listOf(it))
        } ?: run {
            context.playerModel?.setError()
        }
    }

    private fun getMediaItem(): MediaItem? {
        assets?.firstOrNull().let {
            val customMetadata = Bundle().apply {
                putString("parentId", id)
                putString("entityType", entityType.name)
                putString("assetType", it?.assetType?.name)
                putString("shareUrl", shareUrl)
                putString("liveState", liveState?.name)
            }

            val metadata = androidx.media3.common.MediaMetadata.Builder()
                .setTitle(title)
                .setArtist(" ")
                .setTrackNumber(0)
                .setExtras(customMetadata)
                .setArtworkUri(Uri.parse(images?.firstOrNull()?.url ?: ""))
                .setDescription(description)
                .build()

            val mediaItem = it?.asMediaItem()?.buildUpon()
                ?.setMediaId(id)
                ?.setMediaMetadata(metadata)
                ?.build()
            return mediaItem
        }
    }
}
