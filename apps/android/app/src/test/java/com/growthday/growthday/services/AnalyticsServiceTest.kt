package com.growthday.growthday.services

import com.growthday.growthday.services.analytics.Click
import com.growthday.growthday.services.analytics.ElementType
import com.growthday.growthday.services.analytics.ElementVisible
import com.growthday.growthday.services.analytics.InteractionType
import com.growthday.growthday.services.analytics.Scroll
import com.growthday.growthday.utils.Identifiers
import com.growthday.growthday.utils.kebabToTitleCase
import org.junit.Test

class AnalyticsServiceTest {

    @Test
    fun `Click Event RudderStackProperties are built correctly`() {
        // Arrange
        val expectedProperties = mapOf<String, Any>(
            "element_id" to Identifiers.Screens.Welcome.signInButton,
            "type" to "BUTTON",
            "name" to "Sign In"
        )

        // Act
        val testClickEvent = Click(
            elementId = Identifiers.Screens.Welcome.signInButton,
            type = ElementType.BUTTON,
            name = "Sign In"
        )

        // Assert
        val actualProperties = mapOf<String, Any>(
            "element_id" to testClickEvent.properties.getProperty("element_id"),
            "type" to testClickEvent.properties.getProperty("type"),
            "name" to testClickEvent.properties.getProperty("name")
        )
        assert(actualProperties == expectedProperties)
    }

    @Test
    fun `Scroll Event RudderStackProperties are built correctly`() {
        // Arrange
        val expectedProperties = mapOf<String, Any>(
            "element_id" to Identifiers.Screens.Welcome.carousel,
            "type" to "Swipe"
        )

        // Act
        val testScrollEvent = Scroll(
            elementId = Identifiers.Screens.Welcome.carousel,
            type = InteractionType.Swipe
        )

        // Assert
        val actualProperties = mapOf<String, Any>(
            "element_id" to testScrollEvent.properties.getProperty("element_id"),
            "type" to testScrollEvent.properties.getProperty("type"),
        )
        assert(actualProperties == expectedProperties)
    }

    @Test
    fun `Element Visible Event RudderStackProperties are built correctly`() {
        // Arrange
        val expectedProperties = mapOf<String, Any>(
            "element_id" to "carousel-card-1",
            "type" to "CARD",
            "index" to 0,
            "parent_id" to Identifiers.Screens.Welcome.carousel,
            "parent_name" to Identifiers.Screens.Welcome.carousel.kebabToTitleCase(),
            "name" to "Test Carousel Card"
        )

        // Act
        val testElementVisibleEvent = ElementVisible(
            elementId = "carousel-card-1",
            type = ElementType.CARD,
            parentId = Identifiers.Screens.Welcome.carousel,
            parentName = Identifiers.Screens.Welcome.carousel.kebabToTitleCase(),
            name = "Test Carousel Card"
        )

        // Assert
        val actualProperties = mapOf<String, Any>(
            "element_id" to testElementVisibleEvent.properties.getProperty("element_id"),
            "type" to testElementVisibleEvent.properties.getProperty("type"),
            "index" to testElementVisibleEvent.properties.getProperty("index"),
            "parent_id" to testElementVisibleEvent.properties.getProperty("parent_id"),
            "parent_name" to testElementVisibleEvent.properties.getProperty("parent_name"),
            "name" to testElementVisibleEvent.properties.getProperty("name")
        )
        assert(actualProperties == expectedProperties)
    }
}
