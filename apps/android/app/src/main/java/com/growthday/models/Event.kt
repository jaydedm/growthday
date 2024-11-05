package com.growthday.models

import com.amplifyframework.core.model.Model
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.Asset
import com.amplifyframework.datastore.generated.model.EntityImage
import com.amplifyframework.datastore.generated.model.EntityLiveState
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.EntityVisibility
import com.growthday.utils.formattedAsDateAndTime
import com.growthday.utils.formattedAsHMM
import com.growthday.utils.toFoundationDate
import java.util.Calendar

data class Event(
    var visibility: EntityVisibility? = null,
    var id: String = "",
    var title: String = "",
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

                "$startTimeString - $endDate"
            } ?: startTimeString
        }
}
