package com.growthday.growthday.navigation

import androidx.compose.runtime.Composable
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.lifecycle.MutableLiveData
import com.growthday.growthday.LocalAuthSession
import com.growthday.growthday.MockWithThemeAndProviders
import com.growthday.growthday.models.AuthSessionModel
import com.growthday.growthday.services.analytics.AnalyticsService
import com.growthday.growthday.utils.TestTags
import io.mockk.coVerify
import io.mockk.every
import io.mockk.mockk
import io.mockk.mockkObject
import io.mockk.unmockkObject
import org.junit.After
import org.junit.Before
import org.junit.Rule
import org.junit.Test

class AuthenticatedStackTest {

    @get:Rule
    val composeTestRule = createComposeRule()

    private val mockAuthSessionModel = mockk<AuthSessionModel>(relaxed = true)
    private var mockUserId: String? = "testUserId"

    @Before
    fun setUp() {
        mockkObject(AnalyticsService)
        every { mockAuthSessionModel.userId } returns MutableLiveData(mockUserId)
    }

    @After
    fun tearDown() {
        unmockkObject(AnalyticsService)
    }

    @Test
    fun shouldNavigateToDashboard() {
        // Arrange
        composeTestRule.setContent {
            MockAuthenticatedStack()
        }

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Screens.DASHBOARD).assertIsDisplayed()
        coVerify(exactly = 1) { AnalyticsService.screen(Screen.Dashboard.route) }
    }

    @Test
    fun shouldNavigateToJournal() {
        // Arrange
        val testTag = "${TestTags.Nav.BOTTOM_NAV_ITEM}${Screen.Journal.route}"
        composeTestRule.setContent {
            MockAuthenticatedStack()
        }

        // Act
        composeTestRule
            .onNodeWithTag(testTag)
            .performClick()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Screens.JOURNAL).assertIsDisplayed()
        coVerify(exactly = 1) { AnalyticsService.screen(Screen.Journal.route) }
    }

    @Test
    fun shouldNavigateToLearn() {
        // Arrange
        val testTag = "${TestTags.Nav.BOTTOM_NAV_ITEM}${Screen.Learn.route}"
        composeTestRule.setContent {
            MockAuthenticatedStack()
        }

        // Act
        composeTestRule
            .onNodeWithTag(testTag)
            .performClick()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Screens.LEARN).assertIsDisplayed()
        coVerify(exactly = 1) { AnalyticsService.screen(Screen.Learn.route) }
    }

    @Test
    fun shouldNavigateToSearch() {
        // Arrange
        val testTag = "${TestTags.Nav.BOTTOM_NAV_ITEM}${Screen.Search.route}"
        composeTestRule.setContent {
            MockAuthenticatedStack()
        }
        // Act
        composeTestRule
            .onNodeWithTag(testTag)
            .performClick()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Screens.SEARCH).assertIsDisplayed()
        coVerify(exactly = 1) { AnalyticsService.screen(Screen.Search.route) }
    }

    @Test
    fun shouldNavigateToMenu() {
        // Arrange
        val testTag = "${TestTags.Nav.BOTTOM_NAV_ITEM}${Screen.Menu.route}"
        composeTestRule.setContent {
            MockAuthenticatedStack()
        }

        // Act
        composeTestRule
            .onNodeWithTag(testTag)
            .performClick()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Screens.MENU).assertIsDisplayed()
        coVerify(exactly = 1) { AnalyticsService.screen(Screen.Menu.route) }
    }

    @Composable
    private fun MockAuthenticatedStack() {
        val providers = listOf(
            LocalAuthSession provides mockAuthSessionModel
        )
        MockWithThemeAndProviders(providers) {
            AuthenticatedStack()
        }
    }
}
