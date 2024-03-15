package com.growthday.growthday.services

import android.util.Log
import com.growthday.growthday.MainApplication
import com.rudderstack.android.sdk.core.RudderClient
import com.rudderstack.android.sdk.core.RudderProperty
import kotlinx.serialization.json.Json

class AnalyticsService(private val analytics: RudderClient? = MainApplication.analytics) {

    private val TAG = "AnalyticsService"

    fun track(
        eventName: AnalyticsEvent,
        properties: RudderStackProperties? = null
    ) {
        try {
            analytics?.track(
                eventName.value,
                properties?.let { buildRudderProperties(it) }
            )
        } catch (e: Exception) {
            Log.e(TAG, e.toString())
        }
    }

    fun screen(screenName: String) {
        try {
            analytics?.screen(screenName)
        } catch (e: Exception) {
            Log.e(TAG, e.toString())
        }
    }

    fun identify(userId: String) {
        try {
            analytics?.identify(userId)
        } catch (e: Exception) {
            Log.e(TAG, e.toString())
        }
    }

    fun reset(clearAnonymousId: Boolean) {
        try {
            analytics?.reset(clearAnonymousId)
        } catch (e: Exception) {
            Log.e(TAG, e.toString())
        }
    }

    private fun buildRudderProperties(properties: RudderStackProperties): RudderProperty {
        val propertyMap = mutableMapOf<String, Any>()
        propertyMap["id"] = properties.id
        propertyMap["type"] = properties.type.value
        when (properties) {
            is ElementVisibleProperties -> {
                propertyMap["index"] = properties.index
                propertyMap["parent_id"] = properties.parentId
                propertyMap["name"] = properties.name
            }

            is ClickProperties -> {
                propertyMap["index"] = properties.index
                propertyMap["parent_id"] = properties.parentId
                propertyMap["name"] = properties.name
                properties.value?.let { propertyMap["value"] = properties.value }
                properties.context?.let { propertyMap["context"] = properties.context }
            }
        }
        return RudderProperty().putValue(propertyMap)
    }
}

enum class AnalyticsEvent(val value: String) {
    ElementVisible("Element Visible"),
    Scroll("Scroll"),
    Click("Click"),
}

sealed interface AnalyticsType {
    val value: String
}

enum class InteractionType(override val value: String) : AnalyticsType {
    LongPress("Long Press"),
    Swipe("Swipe"),
    AutoScroll("Auto Scroll"),
}

enum class ElementType(override val value: String) : AnalyticsType {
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

interface RudderStackProperties {
    val id: String
    val type: AnalyticsType
}

data class ElementVisibleProperties(
    override val id: String,
    override val type: ElementType,
    val index: Int = 0,
    val parentId: String,
    val name: String
) : RudderStackProperties

data class ClickProperties(
    override val id: String,
    override val type: ElementType,
    val index: Int = 0,
    val parentId: String,
    val name: String,
    val value: String? = null,
    val context: Json? = null
) : RudderStackProperties

data class ScrollProperties(
    override val id: String,
    override val type: InteractionType
) : RudderStackProperties





