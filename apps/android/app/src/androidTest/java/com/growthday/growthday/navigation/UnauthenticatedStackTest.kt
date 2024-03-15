package com.growthday.growthday.navigation

import androidx.compose.runtime.Composable
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextInput
import androidx.lifecycle.MutableLiveData
import androidx.test.espresso.Espresso
import com.growthday.growthday.LocalAnalyticsService
import com.growthday.growthday.LocalAuthSession
import com.growthday.growthday.MockWithThemeAndProviders
import com.growthday.growthday.models.AuthSessionModel
import com.growthday.growthday.models.AuthStatus
import com.growthday.growthday.services.AnalyticsEvent
import com.growthday.growthday.services.AnalyticsService
import com.growthday.growthday.services.ClickProperties
import com.growthday.growthday.services.ElementType
import com.growthday.growthday.utils.TestTags
import io.mockk.Runs
import io.mockk.coEvery
import io.mockk.coVerify
import io.mockk.every
import io.mockk.just
import io.mockk.mockk
import org.junit.Before
import org.junit.Rule
import org.junit.Test

class UnauthenticatedStackTest {

    @get:Rule
    val composeTestRule = createComposeRule()

    private val mockAuthSessionModel = mockk<AuthSessionModel>(relaxed = true)
    private val mockAnalytics = mockk<AnalyticsService>(relaxed = true)
    private var mockAuthStatus = MutableLiveData(AuthStatus.SIGNED_OUT)
    private var mockUserId = MutableLiveData<String?>(null)

    @Before
    fun setUp() {
        every { mockAuthSessionModel.authStatus } returns mockAuthStatus
        every { mockAuthSessionModel.userId } returns mockUserId
        coEvery { mockAnalytics.identify(any()) } just Runs
        coEvery { mockAnalytics.track(any(), any()) } just Runs
        coEvery { mockAnalytics.screen(any()) } just Runs
        coEvery { mockAnalytics.track(any(), any()) } just Runs
    }

    @Test
    fun shouldNavigateToSignUpScreen() {
        // Arrange
        composeTestRule.setContent {
            MockUnauthenticatedStack()
        }

        // Act
        composeTestRule.onNodeWithTag(TestTags.Buttons.SIGN_IN).performClick()
        composeTestRule.onNodeWithTag(TestTags.Buttons.FREE_TRIAL).performClick()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Screens.SIGN_UP).assertIsDisplayed()
        coVerify(exactly = 1) {
            mockAnalytics.track(
                AnalyticsEvent.Click,
                ClickProperties(
                    id = TestTags.Buttons.FREE_TRIAL,
                    parentId = TestTags.Screens.SIGN_IN,
                    type = ElementType.BUTTON,
                    name = "Start your free trial"
                )
            )
        }
    }

    @Test
    fun shouldNavigateToSignInScreen() {
        // Arrange
        composeTestRule.setContent {
            MockUnauthenticatedStack()
        }

        // Act
        composeTestRule.onNodeWithTag(TestTags.Buttons.SIGN_IN).performClick()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Screens.SIGN_IN).assertIsDisplayed()
        coVerify(exactly = 1) {
            mockAnalytics.track(
                AnalyticsEvent.Click,
                ClickProperties(
                    id = TestTags.Buttons.SIGN_IN,
                    parentId = TestTags.Screens.WELCOME,
                    type = ElementType.BUTTON,
                    name = "Sign In"
                )
            )
        }
    }

    @Test
    fun backNavFromSignInShouldNavigateToWelcome() {
        // Arrange
        composeTestRule.setContent {
            MockUnauthenticatedStack()
        }

        // Act
        composeTestRule.onNodeWithTag(TestTags.Buttons.SIGN_IN).performClick()
        Espresso.pressBack()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Screens.WELCOME).assertIsDisplayed()

        // Act
        composeTestRule.onNodeWithTag(TestTags.Buttons.SIGN_IN).performClick()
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
        composeTestRule.onNodeWithTag(TestTags.Buttons.SIGN_IN).performClick()
        composeTestRule.onNodeWithTag(TestTags.Buttons.FORGOT_PASSWORD).performClick()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Screens.FORGOT_PASSWORD).assertIsDisplayed()
        coVerify(exactly = 1) {
            mockAnalytics.track(
                AnalyticsEvent.Click,
                ClickProperties(
                    id = TestTags.Buttons.FORGOT_PASSWORD,
                    parentId = TestTags.Screens.SIGN_IN,
                    type = ElementType.BUTTON,
                    name = "Forgot your password?"
                )
            )
        }
    }

    @Test
    fun shouldShowAndHidePassword() {
        // Arrange
        composeTestRule.setContent {
            MockUnauthenticatedStack()
        }

        // Act & Assert
        composeTestRule.onNodeWithTag(TestTags.Buttons.SIGN_IN).performClick()
        composeTestRule.onNodeWithTag(TestTags.Inputs.PASSWORD)
            .performTextInput("Testing1234!")
        composeTestRule.onNodeWithTag(TestTags.Icons.SHOW_PASSWORD, useUnmergedTree = true)
            .assertIsDisplayed()
        composeTestRule.onNodeWithTag(TestTags.Buttons.TOGGLE_VISIBILITY).performClick()
        composeTestRule.onNodeWithTag(TestTags.Icons.HIDE_PASSWORD, useUnmergedTree = true)
            .assertIsDisplayed()
    }

    @Composable
    private fun MockUnauthenticatedStack() {
        val providers = listOf(
            LocalAuthSession provides mockAuthSessionModel,
            LocalAnalyticsService provides mockAnalytics
        )
        MockWithThemeAndProviders(providers) {
            UnauthenticatedStack()
        }
    }
}

