package com.growthday.growthday.navigation

import androidx.compose.runtime.Composable
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextInput
import androidx.lifecycle.MutableLiveData
import androidx.test.espresso.Espresso
import com.growthday.growthday.LocalAuthSession
import com.growthday.growthday.MockWithThemeAndProviders
import com.growthday.growthday.models.AuthSessionModel
import com.growthday.growthday.models.AuthStatus
import com.growthday.growthday.utils.TestTags
import io.mockk.every
import io.mockk.mockk
import org.junit.Before
import org.junit.Rule
import org.junit.Test

class UnauthenticatedStackTest {

    @get:Rule
    val composeTestRule = createComposeRule()

    private val mockAuthSessionModel = mockk<AuthSessionModel>(relaxed = true)
    private var mockAuthStatus = MutableLiveData(AuthStatus.SIGNED_OUT)
    private var mockUserId = MutableLiveData<String?>(null)

    @Before
    fun setUp() {
        every { mockAuthSessionModel.authStatus } returns mockAuthStatus
        every { mockAuthSessionModel.userId } returns mockUserId
    }

    @Test
    fun shouldNavigateToSignUpScreen() {
        // Arrange
        composeTestRule.setContent {
            MockUnauthenticatedStack()
        }

        // Act
        composeTestRule.onNodeWithTag(TestTags.Buttons.WELCOME_SIGN_IN).performClick()
        composeTestRule.onNodeWithTag(TestTags.Buttons.FREE_TRIAL_BUTTON).performClick()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Screens.SIGN_UP).assertIsDisplayed()
    }

    @Test
    fun shouldNavigateToSignInScreen() {
        // Arrange
        composeTestRule.setContent {
            MockUnauthenticatedStack()
        }

        // Act
        composeTestRule.onNodeWithTag(TestTags.Buttons.WELCOME_SIGN_IN).performClick()
        composeTestRule.onNodeWithTag(TestTags.Buttons.FREE_TRIAL_BUTTON).performClick()
        Espresso.pressBack()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Screens.SIGN_IN).assertIsDisplayed()
    }

    @Test
    fun backNavFromSignInShouldNavigateToWelcome() {
        // Arrange
        composeTestRule.setContent {
            MockUnauthenticatedStack()
        }

        // Act
        composeTestRule.onNodeWithTag(TestTags.Buttons.WELCOME_SIGN_IN).performClick()
        Espresso.pressBack()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Screens.WELCOME).assertIsDisplayed()

        // Act
        composeTestRule.onNodeWithTag(TestTags.Buttons.WELCOME_SIGN_IN).performClick()
        composeTestRule.onNodeWithTag(TestTags.Buttons.UNAUTH_BACK_NAV).performClick()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Screens.WELCOME).assertIsDisplayed()
    }

    @Test
    fun shouldNavigateToForgotPasswordScreen() {
        // Arrange
        composeTestRule.setContent {
            MockUnauthenticatedStack()
        }

        // Act
        composeTestRule.onNodeWithTag(TestTags.Buttons.WELCOME_SIGN_IN).performClick()
        composeTestRule.onNodeWithTag(TestTags.Buttons.FORGOT_PASSWORD_BUTTON).performClick()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Screens.FORGOT_PASSWORD).assertIsDisplayed()
    }

    @Test
    fun shouldShowAndHidePassword() {
        // Arrange
        composeTestRule.setContent {
            MockUnauthenticatedStack()
        }

        // Act & Assert
        composeTestRule.onNodeWithTag(TestTags.Buttons.WELCOME_SIGN_IN).performClick()
        composeTestRule.onNodeWithTag(TestTags.Inputs.SIGN_IN_PASSWORD)
            .performTextInput("Testing1234!")
        composeTestRule.onNodeWithTag(TestTags.Icons.SHOW_PASSWORD, useUnmergedTree = true)
            .assertIsDisplayed()
        composeTestRule.onNodeWithTag(TestTags.Buttons.TOGGLE_VISIBILITY).performClick()
        composeTestRule.onNodeWithTag(TestTags.Icons.HIDE_PASSORD, useUnmergedTree = true)
            .assertIsDisplayed()
    }

    @Composable
    private fun MockUnauthenticatedStack() {
        val providers = listOf(LocalAuthSession provides mockAuthSessionModel)
        MockWithThemeAndProviders(providers) {
            UnauthenticatedStack()
        }
    }
}

