package com.growthday.growthday.screens

import androidx.compose.runtime.Composable
import androidx.compose.runtime.mutableStateOf
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.swipeLeft
import androidx.compose.ui.unit.dp
import androidx.navigation.NavHostController
import com.growthday.growthday.LocalAnalyticsService
import com.growthday.growthday.MockWithThemeAndProviders
import com.growthday.growthday.navigation.LocalLogoOffset
import com.growthday.growthday.navigation.LocalUnauthNavController
import com.growthday.growthday.services.analytics.AnalyticsService
import com.growthday.growthday.services.analytics.InteractionType
import com.growthday.growthday.services.analytics.Scroll
import com.growthday.growthday.utils.TestTags
import io.mockk.Runs
import io.mockk.coEvery
import io.mockk.coVerify
import io.mockk.just
import io.mockk.mockk
import kotlinx.coroutines.delay
import kotlinx.coroutines.runBlocking
import org.junit.Before
import org.junit.Rule
import org.junit.Test

class WelcomeScreenTest {

    @get:Rule
    val composeTestRule = createComposeRule()

    private val mockAnalytics = mockk<AnalyticsService>(relaxed = true)

    @Before
    fun setUp() {
        coEvery { mockAnalytics.track(any()) } just Runs
    }

    @Test
    fun onCarouselSwipe_recordsEventForCard() {
        // Arrange
        composeTestRule.setContent {
            MockWelcomeScreen()
        }

        // Act
        val carousel = composeTestRule.onNodeWithTag(TestTags.Carousels.WELCOME, useUnmergedTree = true)

        runBlocking {
            carousel.performTouchInput {
                swipeLeft()
            }
            delay(1000L) // Delay for 1 second (1000 milliseconds)
        }

        // Assert
        coVerify {
            mockAnalytics.track(
                Scroll(
                    elementId = "carousel-card-0",
                    type = InteractionType.Swipe
                )
            )
        }
    }

    @Composable
    private fun MockWelcomeScreen() {
        val providers = listOf(
            LocalAnalyticsService provides mockAnalytics,
            LocalLogoOffset provides mutableStateOf(0.dp),
            LocalUnauthNavController provides mockk<NavHostController>(relaxed = true)
        )
        MockWithThemeAndProviders(providers) {
            WelcomeScreen()
        }
    }
}
