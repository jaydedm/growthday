package com.growthday.growthday.services

import android.util.Log
import androidx.arch.core.executor.testing.InstantTaskExecutorRule
import com.growthday.growthday.services.analytics.AnalyticsService
import com.growthday.growthday.services.analytics.Click
import com.growthday.growthday.services.analytics.ElementType
import com.growthday.growthday.services.analytics.ElementVisible
import com.growthday.growthday.services.analytics.InteractionType
import com.growthday.growthday.services.analytics.Scroll
import com.growthday.growthday.utils.TestTags
import com.rudderstack.android.sdk.core.RudderClient
import com.rudderstack.android.sdk.core.RudderProperty
import io.mockk.Runs
import io.mockk.coEvery
import io.mockk.coVerify
import io.mockk.every
import io.mockk.just
import io.mockk.mockk
import io.mockk.mockkStatic
import io.mockk.slot
import io.mockk.verify
import org.junit.Before
import org.junit.Rule
import org.junit.Test

class AnalyticsServiceTest {
    @get:Rule
    val instantExecutorRule = InstantTaskExecutorRule()
    private lateinit var mockRudderClient: RudderClient
    private lateinit var mockAnalyticsService: AnalyticsService

    private val testClickEvent = Click(
        elementId = TestTags.Buttons.SIGN_IN,
        type = ElementType.BUTTON,
        name = "Sign In"
    )

    private val testScrollEvent = Scroll(
        elementId = TestTags.Carousels.WELCOME,
        type = InteractionType.Swipe
    )

    private val testElementVisibleEvent = ElementVisible(
        elementId = "carousel-card-1",
        type = ElementType.CARD,
        parentId = TestTags.Carousels.WELCOME,
        parentName = TestTags.Carousels.WELCOME,
        name = "Test Carousel Card"
    )

    @Before
    fun setUp() {
        mockRudderClient = mockk(relaxed = true)
        mockAnalyticsService = AnalyticsService(mockRudderClient)
        mockkStatic(Log::class)
        every { Log.e(any(), any()) } returns 0
    }

    @Test
    fun `AnalyticsService track invokes RudderClient track with expected Click event properties`() {
        // Arrange
        coEvery { mockRudderClient.track(any(), any()) } just Runs
        val expectedProperties = mapOf<String, Any>(
            "element_id" to TestTags.Buttons.SIGN_IN,
            "type" to "BUTTON",
            "name" to "Sign In"
        )

        // Act
        mockAnalyticsService.track(testClickEvent)

        // Assert
        val propertyCaptor = slot<RudderProperty>()
        coVerify(exactly = 1) {
            mockRudderClient.track(
                "Click",
                capture(propertyCaptor)
            )
        }
        val actualProperties = mapOf<String, Any>(
            "element_id" to propertyCaptor.captured.getProperty("element_id"),
            "type" to propertyCaptor.captured.getProperty("type"),
            "name" to propertyCaptor.captured.getProperty("name")
        )
        assert(actualProperties == expectedProperties)
    }

    @Test
    fun `AnalyticsService track invokes RudderClient track with expected Scroll event properties`() {
        // Arrange
        coEvery { mockRudderClient.track(any(), any()) } just Runs
        val expectedProperties = mapOf<String, Any>(
            "element_id" to TestTags.Carousels.WELCOME,
            "type" to "Swipe"
        )

        // Act
        mockAnalyticsService.track(testScrollEvent)

        // Assert
        val propertyCaptor = slot<RudderProperty>()
        coVerify(exactly = 1) {
            mockRudderClient.track(
                "Scroll",
                capture(propertyCaptor)
            )
        }
        val actualProperties = mapOf<String, Any>(
            "element_id" to propertyCaptor.captured.getProperty("element_id"),
            "type" to propertyCaptor.captured.getProperty("type"),
        )
        assert(actualProperties == expectedProperties)
    }

    @Test
    fun `AnalyticsService track invokes RudderClient track with expected Element Visible event properties`() {
        // Arrange
        coEvery { mockRudderClient.track(any(), any()) } just Runs
        val expectedProperties = mapOf<String, Any>(
            "element_id" to "carousel-card-1",
            "type" to "CARD",
            "index" to 0,
            "parent_id" to TestTags.Carousels.WELCOME,
            "parent_name" to TestTags.Carousels.WELCOME,
            "name" to "Test Carousel Card"
        )

        // Act
        mockAnalyticsService.track(testElementVisibleEvent)

        // Assert
        val propertyCaptor = slot<RudderProperty>()
        coVerify(exactly = 1) {
            mockRudderClient.track(
                "Element Visible",
                capture(propertyCaptor)
            )
        }
        val actualProperties = mapOf<String, Any>(
            "element_id" to propertyCaptor.captured.getProperty("element_id"),
            "type" to propertyCaptor.captured.getProperty("type"),
            "index" to propertyCaptor.captured.getProperty("index"),
            "parent_id" to propertyCaptor.captured.getProperty("parent_id"),
            "parent_name" to propertyCaptor.captured.getProperty("parent_name"),
            "name" to propertyCaptor.captured.getProperty("name")
        )
        assert(actualProperties == expectedProperties)
    }

    @Test
    fun `AnalyticsService track invokes RudderClient track and logs errors if thrown`() {
        // Arrange
        coEvery {
            mockRudderClient.track(
                any(),
                any()
            )
        } throws Exception("Analytics Exception occurred")

        // Act
        mockAnalyticsService.track(testElementVisibleEvent)

        // Assert
        verify { Log.e(any(), match { it.contains("Analytics Exception occurred") }) }
    }

    @Test
    fun `AnalyticsService identify invokes RudderClient identify with given userId`() {
        // Arrange
        coEvery { mockRudderClient.identify(any<String>()) } just Runs

        // Act
        mockAnalyticsService.identify("test-user-id")

        // Assert
        coVerify(exactly = 1) { mockRudderClient.identify("test-user-id") }
    }

    @Test
    fun `AnalyticsService identify invokes RudderClient identify and logs errors if thrown`() {
        // Arrange
        coEvery { mockRudderClient.identify(any<String>()) } throws Exception("Error identifying user")

        // Act
        mockAnalyticsService.identify("test-user-id")

        // Assert
        verify { Log.e(any(), match { it.contains("Error identifying user") }) }
    }

    @Test
    fun `AnalyticsService reset invokes RudderClient reset`() {
        // Arrange
        coEvery { mockRudderClient.reset(any()) } just Runs

        // Act
        mockAnalyticsService.reset(true)

        // Assert
        coVerify(exactly = 1) { mockRudderClient.reset(true) }
    }

    @Test
    fun `AnalyticsService reset invokes RudderClient reset and logs errors if thrown`() {
        // Arrange
        coEvery { mockRudderClient.reset(any()) } throws Exception("Error resetting session")

        // Act
        mockAnalyticsService.reset(true)

        // Assert
        verify { Log.e(any(), match { it.contains("Error resetting session") }) }
    }
}
