package com.growthday.growthday.test.ui.screens

import androidx.compose.runtime.Composable
import androidx.compose.runtime.mutableStateOf
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.swipeLeft
import androidx.compose.ui.unit.dp
import androidx.navigation.NavHostController
import com.growthday.growthday.test.ui.MockWithThemeAndProviders
import com.growthday.growthday.navigation.LocalLogoOffset
import com.growthday.growthday.navigation.LocalUnauthNavController
import com.growthday.growthday.screens.WelcomeScreen
import com.growthday.growthday.services.analytics.AnalyticsService
import com.growthday.growthday.services.analytics.ElementType
import com.growthday.growthday.services.analytics.ElementVisible
import com.growthday.growthday.services.analytics.InteractionType
import com.growthday.growthday.services.analytics.Scroll
import com.growthday.growthday.utils.Identifiers
import com.growthday.growthday.utils.kebabToTitleCase
import io.mockk.coVerify
import io.mockk.mockk
import io.mockk.mockkObject
import io.mockk.unmockkObject
import kotlinx.coroutines.delay
import kotlinx.coroutines.runBlocking
import org.junit.After
import org.junit.Before
import org.junit.Rule
import org.junit.Test

class WelcomeScreenTest {

    @get:Rule
    val composeTestRule = createComposeRule()

    @Before
    fun setUp() {
        mockkObject(AnalyticsService)
    }

    @After
    fun tearDown() {
        unmockkObject(AnalyticsService)
    }

    @Test
    fun carouselCard_ElementVisibleEventIsTriggered() {
        // Arrange
        composeTestRule.setContent {
            MockWelcomeScreen()
        }

        // Assert
        coVerify(exactly = 1) {
            AnalyticsService.track(
                ElementVisible(
                    elementId = "${Identifiers.Screens.Welcome.carouselCard}-0",
                    type = ElementType.CARD,
                    parentId = Identifiers.Screens.Welcome.carousel,
                    parentName = Identifiers.Screens.Welcome.carousel.kebabToTitleCase(),
                    name = "Legendary Coaches and Speakers at Your Fingertips"
                )
            )
        }
    }

    @Test
    fun onCarouselSwipe_recordsEventForCard() {
        // Arrange
        composeTestRule.setContent {
            MockWelcomeScreen()
        }

        // Act
        val carousel =
            composeTestRule.onNodeWithTag(
                Identifiers.Screens.Welcome.carousel,
                useUnmergedTree = true
            )

        runBlocking {
            carousel.performTouchInput {
                swipeLeft()
            }
            delay(1000L) // Delay for 1 second (1000 milliseconds)
        }

        // Assert
        coVerify {
            AnalyticsService.track(
                Scroll(
                    elementId = "${Identifiers.Screens.Welcome.carouselCard}-0",
                    type = InteractionType.Swipe
                )
            )
        }
    }

    @Composable
    private fun MockWelcomeScreen() {
        val providers = listOf(
            LocalLogoOffset provides mutableStateOf(0.dp),
            LocalUnauthNavController provides mockk<NavHostController>(relaxed = true)
        )
        MockWithThemeAndProviders(providers) {
            WelcomeScreen()
        }
    }
}
