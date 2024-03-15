package com.growthday.growthday.services

import android.util.Log
import androidx.arch.core.executor.testing.InstantTaskExecutorRule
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

    private val testClickEventProperties = ClickProperties(
        id = TestTags.Buttons.SIGN_IN,
        type = ElementType.BUTTON,
        parentId = TestTags.Screens.WELCOME,
        name = "Sign In"
    )

    private val testScrollEventProperties = ScrollProperties(
        id = TestTags.Carousels.WELCOME,
        type = InteractionType.Swipe
    )

    private val testElementVisibleProperties = ElementVisibleProperties(
        id = TestTags.Carousels.WELCOME,
        type = ElementType.CARD,
        parentId = TestTags.Screens.WELCOME,
        name = "Test carousel card"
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
            "id" to TestTags.Buttons.SIGN_IN,
            "parent_id" to TestTags.Screens.WELCOME,
            "type" to "BUTTON",
            "name" to "Sign In"
        )

        // Act
        mockAnalyticsService.track(
            AnalyticsEvent.Click,
            testClickEventProperties
        )

        // Assert
        val propertyCaptor = slot<RudderProperty>()
        coVerify(exactly = 1) {
            mockRudderClient.track(
                "Click",
                capture(propertyCaptor)
            )
        }
        val actualProperties = mapOf<String, Any>(
            "id" to propertyCaptor.captured.getProperty("id"),
            "parent_id" to propertyCaptor.captured.getProperty("parent_id"),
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
            "id" to TestTags.Carousels.WELCOME,
            "type" to "Swipe"
        )

        // Act
        mockAnalyticsService.track(
            AnalyticsEvent.Scroll,
            testScrollEventProperties
        )

        // Assert
        val propertyCaptor = slot<RudderProperty>()
        coVerify(exactly = 1) {
            mockRudderClient.track(
                "Scroll",
                capture(propertyCaptor)
            )
        }
        val actualProperties = mapOf<String, Any>(
            "id" to propertyCaptor.captured.getProperty("id"),
            "type" to propertyCaptor.captured.getProperty("type"),
        )
        assert(actualProperties == expectedProperties)
    }

    @Test
    fun `AnalyticsService track invokes RudderClient track with expected Element Visible event properties`() {
        // Arrange
        coEvery { mockRudderClient.track(any(), any()) } just Runs
        val expectedProperties = mapOf<String, Any>(
            "id" to TestTags.Carousels.WELCOME,
            "type" to "CARD",
            "parent_id" to TestTags.Screens.WELCOME,
            "name" to "Test carousel card"
        )

        // Act
        mockAnalyticsService.track(
            AnalyticsEvent.ElementVisible,
            testElementVisibleProperties
        )

        // Assert
        val propertyCaptor = slot<RudderProperty>()
        coVerify(exactly = 1) {
            mockRudderClient.track(
                "Element Visible",
                capture(propertyCaptor)
            )
        }
        val actualProperties = mapOf<String, Any>(
            "id" to propertyCaptor.captured.getProperty("id"),
            "type" to propertyCaptor.captured.getProperty("type"),
            "parent_id" to propertyCaptor.captured.getProperty("parent_id"),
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
        mockAnalyticsService.track(
            AnalyticsEvent.ElementVisible,
            testElementVisibleProperties
        )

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
