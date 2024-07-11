package com.growthday.growthday.test.ui.navigation

import androidx.compose.runtime.Composable
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.lifecycle.MutableLiveData
import com.amplifyframework.datastore.generated.model.RecentlyPlayed
import com.growthday.growthday.LocalAuthSession
import com.growthday.growthday.test.ui.MockWithThemeAndProviders
import com.growthday.growthday.models.AuthSessionModel
import com.growthday.growthday.navigation.AuthenticatedStack
import com.growthday.growthday.navigation.LocalRecentlyPlayedModel
import com.growthday.growthday.navigation.Screen
import com.growthday.growthday.utils.Identifiers
import com.growthday.growthday.services.analytics.AnalyticsService
import com.growthday.growthday.test.ui.Mock
import io.mockk.clearAllMocks
import io.mockk.coVerify
import io.mockk.every
import io.mockk.mockk
import io.mockk.mockkObject
import io.mockk.unmockkAll
import io.mockk.unmockkObject
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import org.junit.After
import org.junit.Before
import org.junit.Rule
import org.junit.Test

class AuthenticatedStackTest {

    @get:Rule
    val composeTestRule = createComposeRule()
    private var mockUserId: String? = "testUserId"

    @Before
    fun setUp() {
        clearAllMocks()
        val mockRecentlyPlayedState: StateFlow<List<RecentlyPlayed>> = MutableStateFlow(emptyList())
        mockkObject(AnalyticsService)
        every { Mock.recentlyPlayedModel.recentlyPlayed } returns mockRecentlyPlayedState
        every { Mock.authModel.userId } returns MutableLiveData(mockUserId)
    }

    @After
    fun tearDown() {
        unmockkAll()
    }

    @Test
    fun shouldNavigateToDashboard() {
        // Arrange
        val testTag = "${Identifiers.Nav.AuthenticatedStack.bottomNavItem}${Screen.Dashboard.route}"
        composeTestRule.setContent {
            MockAuthenticatedStack()
        }

        // Act
        composeTestRule
            .onNodeWithTag(testTag)
            .performClick()

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Screens.Dashboard.title).assertIsDisplayed()
        coVerify { AnalyticsService.screen(Screen.Dashboard.route) }
    }

    @Test
    fun shouldNavigateToJournal() {
        // Arrange
        val testTag = "${Identifiers.Nav.AuthenticatedStack.bottomNavItem}${Screen.Journal.route}"
        composeTestRule.setContent {
            MockAuthenticatedStack()
        }

        // Act
        composeTestRule
            .onNodeWithTag(testTag)
            .performClick()

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Screens.Journal.title).assertIsDisplayed()
        coVerify(exactly = 1) { AnalyticsService.screen(Screen.Journal.route) }
    }

    @Test
    fun shouldNavigateToLearn() {
        // Arrange
        val testTag = "${Identifiers.Nav.AuthenticatedStack.bottomNavItem}${Screen.Learn.route}"
        composeTestRule.setContent {
            MockAuthenticatedStack()
        }

        // Act
        composeTestRule
            .onNodeWithTag(testTag)
            .performClick()

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Screens.Learn.title).assertIsDisplayed()
        coVerify(exactly = 1) { AnalyticsService.screen(Screen.Learn.route) }
    }

    @Test
    fun shouldNavigateToYouStack() {
        // Arrange
        val testTag = "${Identifiers.Nav.AuthenticatedStack.bottomNavItem}${Screen.You.route}"
        composeTestRule.setContent {
            MockAuthenticatedStack()
        }

        // Act
        composeTestRule
            .onNodeWithTag(testTag)
            .performClick()

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Screens.You.title).assertIsDisplayed()
        coVerify(exactly = 1) { AnalyticsService.screen(Screen.You.route) }
    }

    @Composable
    private fun MockAuthenticatedStack() {
        MockWithThemeAndProviders(
            listOf(LocalRecentlyPlayedModel provides Mock.recentlyPlayedModel)
        ) {
            AuthenticatedStack()
        }
    }
}
