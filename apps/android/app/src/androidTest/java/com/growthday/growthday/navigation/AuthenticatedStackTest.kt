package com.growthday.growthday.navigation

import androidx.compose.runtime.Composable
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.lifecycle.MutableLiveData
import com.growthday.growthday.LocalAnalyticsService
import com.growthday.growthday.LocalAuthSession
import com.growthday.growthday.MockWithThemeAndProviders
import com.growthday.growthday.models.AuthSessionModel
import com.growthday.growthday.services.AnalyticsService
import com.growthday.growthday.utils.TestTags
import io.mockk.Runs
import io.mockk.coEvery
import io.mockk.every
import io.mockk.just
import io.mockk.mockk
import org.junit.Before
import org.junit.Rule
import org.junit.Test

class AuthenticatedStackTest {

    @get:Rule
    val composeTestRule = createComposeRule()

    private val mockAuthSessionModel = mockk<AuthSessionModel>(relaxed = true)
    private val mockAnalytics = mockk<AnalyticsService>(relaxed = true)
    private var mockUserId: String? = "testUserId"

    @Before
    fun setUp() {
        every { mockAuthSessionModel.userId } returns MutableLiveData(mockUserId)
        coEvery { mockAnalytics.identify(any()) } just Runs
        coEvery { mockAnalytics.track(any(), any()) } just Runs
        coEvery { mockAnalytics.screen(any()) } just Runs
        coEvery { mockAnalytics.track(any(), any()) } just Runs
    }

    @Test
    fun shouldNavigateToDashboard() {
        // Arrange
        composeTestRule.setContent {
            MockAuthenticatedStack()
        }

        // Act
        composeTestRule
            .onNodeWithTag("${TestTags.Nav.BOTTOM_NAV_ITEM}dashboard")
            .performClick()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Screens.DASHBOARD).assertIsDisplayed()
    }

    @Test
    fun shouldNavigateToJournal() {
        // Arrange
        composeTestRule.setContent {
            MockAuthenticatedStack()
        }

        // Act
        composeTestRule
            .onNodeWithTag("${TestTags.Nav.BOTTOM_NAV_ITEM}journal")
            .performClick()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Screens.JOURNAL).assertIsDisplayed()
    }

    @Test
    fun shouldNavigateToLearn() {
        // Arrange
        composeTestRule.setContent {
            MockAuthenticatedStack()
        }

        // Act
        composeTestRule
            .onNodeWithTag("${TestTags.Nav.BOTTOM_NAV_ITEM}learn")
            .performClick()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Screens.LEARN).assertIsDisplayed()
    }

    @Test
    fun shouldNavigateToSearch() {
        // Arrange
        composeTestRule.setContent {
            MockAuthenticatedStack()
        }
        // Act
        composeTestRule
            .onNodeWithTag("${TestTags.Nav.BOTTOM_NAV_ITEM}search")
            .performClick()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Screens.SEARCH).assertIsDisplayed()
    }

    @Test
    fun shouldNavigateToMenu() {
        // Arrange
        composeTestRule.setContent {
            MockAuthenticatedStack()
        }
        // Act
        composeTestRule
            .onNodeWithTag("${TestTags.Nav.BOTTOM_NAV_ITEM}menu")
            .performClick()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Screens.MENU).assertIsDisplayed()
    }

    @Composable
    private fun MockAuthenticatedStack() {
        val providers = listOf(
            LocalAnalyticsService provides mockAnalytics,
            LocalAuthSession provides mockAuthSessionModel
        )
        MockWithThemeAndProviders(providers) {
            AuthenticatedStack()
        }
    }
}
