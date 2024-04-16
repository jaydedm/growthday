package com.growthday.growthday.test.ui.screens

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
import com.growthday.growthday.LocalAuthSession
import com.growthday.growthday.test.ui.MockWithThemeAndProviders
import com.growthday.growthday.models.AuthSessionModel
import com.growthday.growthday.models.AuthStatus
import com.growthday.growthday.navigation.AppNavigator
import com.growthday.growthday.services.analytics.AnalyticsService
import com.growthday.growthday.services.analytics.Click
import com.growthday.growthday.services.analytics.ElementType
import com.growthday.growthday.utils.Identifiers
import io.mockk.coEvery
import io.mockk.coVerify
import io.mockk.every
import io.mockk.mockk
import io.mockk.mockkObject
import io.mockk.unmockkObject
import org.junit.After
import org.junit.Before
import org.junit.Rule
import org.junit.Test


class ForgotPasswordScreenTest {
    // TODO: Can we use string resources to find nodes instead of test tags?

    @get:Rule
    val composeTestRule = createComposeRule()

    private val email = "test@gmail.com"
    private val mockAuthSessionModel = mockk<AuthSessionModel>(relaxed = true)
    private var mockAuthStatus = MutableLiveData(AuthStatus.SIGNED_OUT)
    private var mockUserId = MutableLiveData<String?>(null)

    @Before
    fun setUp() {
        mockkObject(AnalyticsService)
        every { mockAuthSessionModel.authStatus } returns mockAuthStatus
        every { mockAuthSessionModel.userId } returns mockUserId
    }

    @After
    fun tearDown() {
        unmockkObject(AnalyticsService)
    }


    @Test
    fun buttonsAreDisabledWhenInvalidEmail() {
        // Arrange
        composeTestRule.setContent {
            MockAppNavigator()
        }
        navigateToForgotPassword()

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Screens.ForgotPassword.sendCodeButton)
            .assertIsNotEnabled()
        composeTestRule.onNodeWithTag(Identifiers.Screens.ForgotPassword.haveCodeButton)
            .assertIsNotEnabled()

        // Act
        composeTestRule.onNodeWithTag(Identifiers.Screens.ForgotPassword.emailField)
            .performTextInput("nope")

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Screens.ForgotPassword.sendCodeButton)
            .assertIsNotEnabled()
        composeTestRule.onNodeWithTag(Identifiers.Screens.ForgotPassword.haveCodeButton)
            .assertIsNotEnabled()
        composeTestRule.onNodeWithTag(Identifiers.Screens.ForgotPassword.emailField)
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
        composeTestRule.onNodeWithTag(Identifiers.Screens.ForgotPassword.emailField)
            .performTextInput("test@gmail.com")
        composeTestRule.onNodeWithTag(Identifiers.Screens.ForgotPassword.sendCodeButton)
            .performClick()

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Screens.ForgotPassword.emailField)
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
        composeTestRule.onNodeWithTag(Identifiers.Screens.ForgotPassword.emailField)
            .performTextInput(email)
        composeTestRule.onNodeWithTag(Identifiers.Screens.ForgotPassword.sendCodeButton)
            .performClick()

        // Assert
        coVerify(exactly = 1) { mockAuthSessionModel.sendVerificationCode(email) }
        coVerify(exactly = 1) {
            AnalyticsService.track(
                Click(
                    elementId = Identifiers.Screens.ForgotPassword.sendCodeButton,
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
        composeTestRule.onNodeWithTag(Identifiers.Screens.ForgotPassword.emailField)
            .performTextInput(email)
        composeTestRule.onNodeWithTag(Identifiers.Screens.ForgotPassword.haveCodeButton)
            .performClick()

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.title).assertIsDisplayed()
        coVerify(exactly = 0) { mockAuthSessionModel.sendVerificationCode(any()) }
        coVerify(exactly = 1) {
            AnalyticsService.track(
                Click(
                    elementId = Identifiers.Screens.ForgotPassword.haveCodeButton,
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
        composeTestRule.onNodeWithTag(Identifiers.Screens.ForgotPassword.backToSignInButton)
            .performClick()


        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Screens.SignIn.title).isDisplayed()
        coVerify(exactly = 1) {
            AnalyticsService.track(
                Click(
                    elementId = Identifiers.Screens.ForgotPassword.backToSignInButton,
                    type = ElementType.BUTTON,
                    name = "Back to Sign in"
                )
            )
        }
    }

    private fun navigateToForgotPassword() {
        composeTestRule.onNodeWithTag(Identifiers.Screens.Welcome.signInButton).performClick()
        composeTestRule.onNodeWithTag(Identifiers.Screens.SignIn.forgotPasswordButton)
            .performClick()
    }

    @Composable
    private fun MockAppNavigator() {
        val providers = listOf(
            LocalAuthSession provides mockAuthSessionModel
        )
        MockWithThemeAndProviders(providers) {
            AppNavigator()
        }
    }
}
