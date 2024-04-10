package com.growthday.growthday.services.analytics

import com.rudderstack.android.sdk.core.RudderProperty
import kotlinx.serialization.json.Json

interface Trackable {
    var eventName: String
    var properties: RudderProperty
    fun buildRudderProperties(): RudderProperty
}

data class Click(
    val elementId: String,
    val type: ElementType,
    val index: Int? = 0,
    var parentId: String? = null,
    var parentName: String? = null,
    var name: String,
    var value: String? = null,
    var context: Json? = null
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
        propertyMap["name"] = name
        value?.let { propertyMap["value"] = it }
        context?.let { propertyMap["context"] = it }
        return RudderProperty().putValue(propertyMap)
    }
}

data class ElementVisible(
    val elementId: String,
    val type: ElementType,
    val index: Int? = 0,
    var parentId: String? = null,
    var parentName: String? = null,
    var name: String,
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
        propertyMap["name"] = name
        return RudderProperty().putValue(propertyMap)
    }
}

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
