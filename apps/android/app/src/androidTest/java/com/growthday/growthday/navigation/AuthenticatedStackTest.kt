package com.growthday.growthday.navigation

import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.lifecycle.MutableLiveData
import com.growthday.growthday.LocalAuthSession
import com.growthday.growthday.models.AuthSessionModel
import com.growthday.growthday.styles.GrowthDayTheme
import com.growthday.growthday.utils.TestTags
import io.mockk.every
import io.mockk.mockk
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
        every { mockAuthSessionModel.userId } returns MutableLiveData(mockUserId)
    }

    @Test
    fun shouldNavigateToDashboard() {
        // Arrange
        composeTestRule.setContent {
            MockMainAppNavigator()
        }

        // Act
        composeTestRule.onNodeWithTag("${TestTags.Nav.BOTTOM_NAV_ITEM}dashboard").performClick()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Screens.DASHBOARD).assertIsDisplayed()
    }

    @Test
    fun shouldNavigateToJournal() {
        // Arrange
        composeTestRule.setContent {
            MockMainAppNavigator()
        }

        // Act
        composeTestRule.onNodeWithTag("${TestTags.Nav.BOTTOM_NAV_ITEM}journal").performClick()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Screens.JOURNAL).assertIsDisplayed()
    }

    @Test
    fun shouldNavigateToLearn() {
        // Arrange
        composeTestRule.setContent {
            MockMainAppNavigator()
        }

        // Act
        composeTestRule.onNodeWithTag("${TestTags.Nav.BOTTOM_NAV_ITEM}learn").performClick()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Screens.LEARN).assertIsDisplayed()
    }

    @Test
    fun shouldNavigateToSearch() {
        // Arrange
        composeTestRule.setContent {
            MockMainAppNavigator()
        }
        // Act
        composeTestRule.onNodeWithTag("${TestTags.Nav.BOTTOM_NAV_ITEM}search").performClick()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Screens.SEARCH).assertIsDisplayed()
    }

    @Test
    fun shouldNavigateToMenu() {
        // Arrange
        composeTestRule.setContent {
            MockMainAppNavigator()
        }
        // Act
        composeTestRule.onNodeWithTag("${TestTags.Nav.BOTTOM_NAV_ITEM}menu").performClick()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Screens.MENU).assertIsDisplayed()
    }

    @Composable
    fun MockMainAppNavigator() {
        GrowthDayTheme {
            Surface(
                modifier = Modifier.fillMaxSize(),
                color = MaterialTheme.colorScheme.background
            ) {
                CompositionLocalProvider(LocalAuthSession provides mockAuthSessionModel) {
                    AuthenticatedStack()
                }
            }
        }
    }
}