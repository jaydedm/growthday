package com.growthday.services.analytics

import androidx.annotation.OptIn
import androidx.media3.common.util.UnstableApi
import com.growthday.models.LifescoreType
import com.growthday.models.mediaPlayer.PlaybackProperties
import com.rudderstack.android.sdk.core.RudderProperty
import kotlinx.serialization.json.Json
import java.util.Locale

interface Trackable {
    var eventName: String
    var properties: RudderProperty
    fun buildRudderProperties(): RudderProperty
}

// TODO: Learn Shelves
// TODO: View All
// TODO: Search / Search Button
data class Click(
    val elementId: String,
    val type: ElementType,
    val index: Int? = 0,
    var parentId: String? = null,
    var parentName: String? = null,
    var name: String,
    var value: String? = null,
    var context: Json? = null,
    val interactionSessionId: String? = null,
) : Trackable {
    override var eventName: String = "Click"
    override var properties = buildRudderProperties()
    override fun buildRudderProperties(): RudderProperty {
        val propertyMap = mutableMapOf<String, Any>()
        propertyMap["element_id"] = elementId
        propertyMap["type"] = type.value
        index?.let { propertyMap["index"] = it }
        parentId?.let { propertyMap["parent_id"] = it }
        parentName?.let { propertyMap["parent_name"] = it }
        interactionSessionId?.let { propertyMap["interactionSessionId"] = it }
        propertyMap["name"] = name
        value?.let { propertyMap["value"] = it }
        context?.let { propertyMap["context"] = it }
        return RudderProperty().putValue(propertyMap)
    }
}

data class GrowthLoopEvent(
    val stepsCompleted: Int,
    val streakCount: Int,
    val type: GrowthLoopEventType,
    val stepId: String? = null,
) : Trackable {
    override var eventName: String = type.value
    override var properties = buildRudderProperties()
    override fun buildRudderProperties(): RudderProperty {
        val propertyMap = mutableMapOf<String, Any>()
        stepId?.let { propertyMap["task_id"] = it }
        propertyMap["tasks_completed"] = stepsCompleted
        propertyMap["streak_count"] = streakCount
        return RudderProperty().putValue(propertyMap)
    }
}

data class GrowthCoinEarnedEvent(
    val source: String,
    val sourceEvent: String,
    val count: Int,
    val balance: Int
) : Trackable {
    override var eventName: String = "coin_earned"
    override var properties = buildRudderProperties()
    override fun buildRudderProperties(): RudderProperty {
        val propertyMap = mutableMapOf<String, Any>()
        propertyMap["source"] = source
        propertyMap["source_event"] = sourceEvent
        propertyMap["count"] = count
        propertyMap["balance"] = balance
        return RudderProperty().putValue(propertyMap)
    }
}

data class LifeScoresEvent(
    val type: LifeScoresEventType,
    val scoreType: LifescoreType,
    val averagePercentage: Int,
    val scoreMap: Map<String, Int>
) : Trackable {
    override var eventName: String = type.value
    override var properties = buildRudderProperties()
    override fun buildRudderProperties(): RudderProperty {
        val propertyMap = mutableMapOf<String, Any>()
        propertyMap["score_type"] = scoreType.shortName.uppercase(Locale.ENGLISH)
        propertyMap["average_score_percentage"] = averagePercentage
        propertyMap["score_map"] = scoreMap
        return RudderProperty().putValue(propertyMap)
    }
}

// TODO: Learn Shelves
// TODO: View All
// TODO: Search
data class ElementVisible(
    val elementId: String,
    val type: ElementType,
    var name: String,
    val index: Int? = 0,
    var parentId: String? = null,
    var parentName: String? = null,
    val interactionSessionId: String? = null,
) : Trackable {
    override var eventName: String = "Element Visible"
    override var properties = buildRudderProperties()
    override fun buildRudderProperties(): RudderProperty {
        val propertyMap = mutableMapOf<String, Any>()
        propertyMap["element_id"] = elementId
        propertyMap["type"] = type.value
        index?.let { propertyMap["index"] = it }
        parentId?.let { propertyMap["parent_id"] = it }
        parentName?.let { propertyMap["parent_name"] = it }
        interactionSessionId?.let { propertyMap["interactionSessionId"] = it }
        propertyMap["name"] = name
        return RudderProperty().putValue(propertyMap)
    }
}

// TODO: Learn Shelves
// TODO: View All
// TODO: Search
data class Scroll(
    val elementId: String,
    val type: InteractionType,
) : Trackable {
    override var eventName: String = "Scroll"
    override var properties = buildRudderProperties()
    override fun buildRudderProperties(): RudderProperty {
        val propertyMap = mutableMapOf<String, Any>()
        propertyMap["element_id"] = elementId
        propertyMap["type"] = type.value
        return RudderProperty().putValue(propertyMap)
    }
}

data class Search(
    val queryContent: String,
    val resultCount: Int,
) : Trackable {
    override var eventName: String = "Universal Search"
    override var properties = buildRudderProperties()
    override fun buildRudderProperties(): RudderProperty {
        val propertyMap = mutableMapOf<String, Any>()
        propertyMap["query_content"] = queryContent
        propertyMap["result_count"] = resultCount
        return RudderProperty().putValue(propertyMap)
    }
}

data class PlaybackEvent(
    val playbackProperties: PlaybackProperties
) : Trackable {
    override var eventName: String = playbackProperties.name
    override var properties: RudderProperty = buildRudderProperties()

    @OptIn(UnstableApi::class)
    override fun buildRudderProperties(): RudderProperty {
        return RudderProperty().putValue(
            mutableMapOf<String, Any?>().apply {
                put("session_id", playbackProperties.sessionId)
                put("interactionSessionId", playbackProperties.recommendationId)
                put("content_asset_id", playbackProperties.contentAssetID)
                put("position", playbackProperties.position)
                put("total_length", playbackProperties.totalLength ?: "null")
                put("bitrate", playbackProperties.bitrate)
                put("framerate", playbackProperties.frameRate)
                put("video_player", playbackProperties.videoPlayer)
                put("sound", playbackProperties.sound)
                put("full_screen", playbackProperties.fullScreen)
                put("quality", playbackProperties.quality)
                put("method", playbackProperties.method ?: "null")
                put("livestream", playbackProperties.liveStream)
                put("playback_delay", playbackProperties.playbackDelay ?: "null")
            })
    }
}

// TODO: Player Details
// TODO: Search Button
enum class ElementType(val value: String) {
    BUTTON("BUTTON"),
    TEXT("TEXT"),
    SLIDER("SLIDER"),
    CAROUSEL("CAROUSEL"),
    CARD("CARD"),
    MODAL("MODAL"),
    SEARCH_BAR("SEARCH BAR"),
    CHECKBOX("CHECKBOX"),
    RADIO_BUTTONS("RADIO BUTTONS"),
    CHIPS("CHIPS"),
    TABS("TABS"),
    SWITCH("SWITCH")
}

enum class InteractionType(val value: String) {
    LongPress("Long Press"),
    Swipe("Swipe"),
    AutoScroll("Auto Scroll"),
}

enum class PlaybackEventType(val value: String) {
    PLAYBACK_STARTED("Video Playback Started"),
    PLAYBACK_PAUSED("Video Playback Paused"),
    PLAYBACK_INTERRUPTED("Video Playback Interrupted"),
    PLAYBACK_RESUMED("Video Playback Resumed"),
    PLAYBACK_COMPLETED("Video Playback Completed"),
    BUFFER_STARTED("Video Playback Buffer Started"),
    BUFFER_COMPLETED("Video Playback Buffer Completed"),
    SEEK_STARTED("Video Playback Seek Started"),
    SEEK_COMPLETED("Video Playback Seek Completed")
}

enum class GrowthLoopEventType(val value: String) {
    TASK_STARTED("dashboard_task_start"),
    TASK_COMPLETED("dashboard_task_completed"),
    LOOP_COMPLETED("dashboard_streak_completed");
}

enum class LifeScoresEventType(val value: String) {
    COMPLETED("lifescore_completed");
}
