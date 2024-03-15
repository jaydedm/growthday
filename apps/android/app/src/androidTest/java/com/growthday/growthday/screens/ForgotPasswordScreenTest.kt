package com.growthday.growthday.screens

import androidx.compose.runtime.Composable
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.assertTextContains
import androidx.compose.ui.test.isDisplayed
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextInput
import androidx.lifecycle.MutableLiveData
import com.amplifyframework.auth.cognito.exceptions.service.LimitExceededException
import com.growthday.growthday.LocalAnalyticsService
import com.growthday.growthday.LocalAuthSession
import com.growthday.growthday.MockWithThemeAndProviders
import com.growthday.growthday.models.AuthSessionModel
import com.growthday.growthday.models.AuthStatus
import com.growthday.growthday.navigation.AppNavigator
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


class ForgotPasswordScreenTest {
    // TODO: Can we use string resources to find nodes instead of test tags?

    @get:Rule
    val composeTestRule = createComposeRule()

    private val email = "test@gmail.com"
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
    fun buttonsAreDisabledWhenInvalidEmail() {
        // Arrange
        composeTestRule.setContent {
            MockAppNavigator()
        }
        navigateToForgotPassword()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Buttons.SEND_VERIFICATION_CODE)
            .assertIsNotEnabled()
        composeTestRule.onNodeWithTag(TestTags.Buttons.FORGOT_PASSWORD_HAVE_CODE)
            .assertIsNotEnabled()

        // Act
        composeTestRule.onNodeWithTag(TestTags.Inputs.EMAIL)
            .performTextInput("nope")

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Buttons.SEND_VERIFICATION_CODE)
            .assertIsNotEnabled()
        composeTestRule.onNodeWithTag(TestTags.Buttons.FORGOT_PASSWORD_HAVE_CODE)
            .assertIsNotEnabled()
        composeTestRule.onNodeWithTag(TestTags.Inputs.EMAIL)
            .assertTextContains("Should be a valid email address")
    }

    @Test
    fun shouldDisplayErrorMessageIfThrown() {
        // Arrange
        val errorMessage = "Attempt limit exceeded, please try after some time"
        coEvery { mockAuthSessionModel.sendVerificationCode(any()) } coAnswers {
            LimitExceededException(
                cause = Throwable(errorMessage)
            )
        }
        composeTestRule.setContent {
            MockAppNavigator()
        }
        navigateToForgotPassword()

        // Act
        composeTestRule.onNodeWithTag(TestTags.Inputs.EMAIL)
            .performTextInput("test@gmail.com")
        composeTestRule.onNodeWithTag(TestTags.Buttons.SEND_VERIFICATION_CODE).performClick()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Inputs.EMAIL)
            .assertTextContains(errorMessage)
    }

    @Test
    fun shouldSendVerificationCode() {
        // Arrange
        coEvery { mockAuthSessionModel.sendVerificationCode(any()) } coAnswers {
            null
        }
        composeTestRule.setContent {
            MockAppNavigator()
        }
        navigateToForgotPassword()

        // Act
        composeTestRule.onNodeWithTag(TestTags.Inputs.EMAIL)
            .performTextInput(email)
        composeTestRule.onNodeWithTag(TestTags.Buttons.SEND_VERIFICATION_CODE).performClick()

        // Assert
        coVerify(exactly = 1) { mockAuthSessionModel.sendVerificationCode(email) }
        coVerify(exactly = 1) {
            mockAnalytics.track(
                AnalyticsEvent.Click,
                ClickProperties(
                    id = TestTags.Buttons.SEND_VERIFICATION_CODE,
                    parentId = TestTags.Screens.FORGOT_PASSWORD,
                    type = ElementType.BUTTON,
                    name = "Next"
                )
            )
        }
    }

    @Test
    fun haveCodeButtonShouldNavigateToConfirmation() {
        // Arrange
        composeTestRule.setContent {
            MockAppNavigator()
        }
        navigateToForgotPassword()

        // Act
        composeTestRule.onNodeWithTag(TestTags.Inputs.EMAIL).performTextInput(email)
        composeTestRule.onNodeWithTag(TestTags.Buttons.FORGOT_PASSWORD_HAVE_CODE).performClick()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Screens.RESET_PASSWORD).assertIsDisplayed()
        coVerify(exactly = 0) { mockAuthSessionModel.sendVerificationCode(any()) }
        coVerify(exactly = 1) {
            mockAnalytics.track(
                AnalyticsEvent.Click,
                ClickProperties(
                    id = TestTags.Buttons.FORGOT_PASSWORD_HAVE_CODE,
                    parentId = TestTags.Screens.FORGOT_PASSWORD,
                    type = ElementType.BUTTON,
                    name = "Already have a code?"
                )
            )
        }
    }

    @Test
    fun backToSignInShouldNavigateToSignInScreen() {
        // Arrange
        composeTestRule.setContent {
            MockAppNavigator()
        }
        navigateToForgotPassword()

        // Act
        composeTestRule.onNodeWithTag(TestTags.Buttons.BACK_TO_SIGN_IN).performClick()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Screens.SIGN_IN).isDisplayed()
        coVerify(exactly = 1) {
            mockAnalytics.track(
                AnalyticsEvent.Click,
                ClickProperties(
                    id = TestTags.Buttons.BACK_TO_SIGN_IN,
                    parentId = TestTags.Screens.FORGOT_PASSWORD,
                    type = ElementType.BUTTON,
                    name = "Back to Sign in"
                )
            )
        }
    }

    private fun navigateToForgotPassword() {
        composeTestRule.onNodeWithTag(TestTags.Buttons.SIGN_IN).performClick()
        composeTestRule.onNodeWithTag(TestTags.Buttons.FORGOT_PASSWORD).performClick()
    }

    @Composable
    private fun MockAppNavigator() {
        val providers = listOf(
            LocalAnalyticsService provides mockAnalytics,
            LocalAuthSession provides mockAuthSessionModel
        )
        MockWithThemeAndProviders(providers) {
            AppNavigator()
        }
    }
}
