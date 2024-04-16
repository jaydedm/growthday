package com.growthday.growthday.test.ui.screens

import androidx.compose.runtime.Composable
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.assertTextContains
import androidx.compose.ui.test.click
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextInput
import androidx.compose.ui.test.performTouchInput
import androidx.lifecycle.MutableLiveData
import androidx.test.espresso.Espresso
import com.amplifyframework.auth.cognito.exceptions.service.CodeExpiredException
import com.amplifyframework.auth.cognito.exceptions.service.CodeMismatchException
import com.amplifyframework.auth.cognito.exceptions.service.InvalidParameterException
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

class ResetPasswordScreenTest {
    // TODO: WelcomeScreen

    @get:Rule
    val composeTestRule = createComposeRule()

    val verificationCode = "111111"
    val email = "test@gmail.com"
    val password = "Test123!"
    private val invalidPasswordError =
        "Choose a password with at least 8 characters. Choose a mixture of upper and lower case letters, numbers, and symbols."

    private val mockAuthSessionModel = mockk<AuthSessionModel>(relaxed = true)
    private var mockAuthStatus = MutableLiveData(AuthStatus.SIGNED_OUT)
    private var mockUserId = MutableLiveData<String?>(null)

    @Before
    fun setUp() {
        mockkObject(AnalyticsService)
        every { mockAuthSessionModel.authStatus } returns mockAuthStatus
        every { mockAuthSessionModel.userId } returns mockUserId
        coEvery { mockAuthSessionModel.sendVerificationCode(any()) } coAnswers {
            null
        }
    }

    @After
    fun tearDown() {
        unmockkObject(AnalyticsService)
    }

    @Test
    fun buttonDisabledWhenNoCodeProvided() {
        // Arrange
        composeTestRule.setContent {
            MockAppNavigator()
        }
        navigateToResetPassword()

        // Act
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.passwordField)
            .performTextInput(password)
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.confirmPasswordField)
            .performTextInput(password)

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.submitCodeButton)
            .assertIsNotEnabled()
    }

    @Test
    fun buttonDisabledPasswordsDoNotMatch() {
        // Arrange
        composeTestRule.setContent {
            MockAppNavigator()
        }
        navigateToResetPassword()

        // Act
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.passwordField)
            .performTextInput(password)
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.confirmPasswordField)
            .performTextInput("Test123")

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.submitCodeButton)
            .assertIsNotEnabled()
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.passwordField)
            .assertTextContains("Passwords do not match")
    }

    @Test
    fun buttonDisabledWhenPasswordInvalid() {
        // Arrange
        composeTestRule.setContent {
            MockAppNavigator()
        }
        navigateToResetPassword()

        // Act
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.passwordField)
            .performTextInput("nope")
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.confirmPasswordField)
            .performTextInput("nope")
        composeTestRule.waitForIdle()

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.submitCodeButton)
            .assertIsNotEnabled()
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.passwordField)
            .assertTextContains(invalidPasswordError)
    }

    @Test
    fun shouldDisplayCodeMismatchErrorIfThrown() {
        // Arrange
        val errorMessage = "Invalid confirmation code"
        coEvery { mockAuthSessionModel.confirmResetPassword(any(), any(), any()) } coAnswers {
            CodeMismatchException(
                cause = Throwable(errorMessage)
            )
        }

        composeTestRule.setContent {
            MockAppNavigator()
        }
        navigateToResetPassword()

        // Act
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.verificationCodeField)
            .performTextInput(verificationCode)
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.passwordField)
            .performTextInput(password)
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.confirmPasswordField)
            .performTextInput(password)
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.submitCodeButton)
            .performClick()

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.verificationCodeField)
            .assertTextContains(errorMessage)
    }

    @Test
    fun shouldDisplayCodeExpiredErrorIfThrown() {
        // Arrange
        val errorMessage = "Verification code has expired"
        coEvery { mockAuthSessionModel.confirmResetPassword(any(), any(), any()) } coAnswers {
            CodeExpiredException(
                cause = Throwable(errorMessage)
            )
        }

        composeTestRule.setContent {
            MockAppNavigator()
        }
        navigateToResetPassword()

        // Act
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.verificationCodeField)
            .performTextInput(verificationCode)
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.passwordField)
            .performTextInput(password)
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.confirmPasswordField)
            .performTextInput(password)
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.submitCodeButton)
            .performClick()

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.verificationCodeField)
            .assertTextContains(errorMessage)
    }

    @Test
    fun shouldDisplayAnyAuthExceptionMessageIfThrown() {
        // Arrange
        val errorMessage = "Some other auth exception"
        coEvery { mockAuthSessionModel.confirmResetPassword(any(), any(), any()) } coAnswers {
            InvalidParameterException(
                cause = Throwable(errorMessage)
            )
        }

        composeTestRule.setContent {
            MockAppNavigator()
        }
        navigateToResetPassword()

        // Act
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.verificationCodeField)
            .performTextInput(verificationCode)
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.passwordField)
            .performTextInput(password)
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.confirmPasswordField)
            .performTextInput(password)
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.submitCodeButton)
            .performClick()

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.verificationCodeField)
            .assertTextContains(errorMessage)
    }

    @Test
    fun shouldDisplayErrorIfPasswordTooShort() {
        // Arrange
        composeTestRule.setContent {
            MockAppNavigator()
        }
        navigateToResetPassword()

        // Act
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.passwordField)
            .performTextInput("Test1$")
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.confirmPasswordField)
            .performTextInput("Test1$")

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.passwordField)
            .assertTextContains(invalidPasswordError)
    }

    @Test
    fun shouldDisplayErrorIfPasswordMissingNumber() {
        // Arrange
        composeTestRule.setContent {
            MockAppNavigator()
        }
        navigateToResetPassword()

        // Act
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.passwordField)
            .performTextInput("Testabc$")
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.confirmPasswordField)
            .performTextInput("Testabc$")

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.passwordField)
            .assertTextContains(invalidPasswordError)
    }

    @Test
    fun shouldDisplayErrorIfPasswordMissingLowerCase() {
        // Arrange
        composeTestRule.setContent {
            MockAppNavigator()
        }
        navigateToResetPassword()

        // Act
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.passwordField)
            .performTextInput("TEST123$")
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.confirmPasswordField)
            .performTextInput("TEST123$")

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.passwordField)
            .assertTextContains(invalidPasswordError)
    }

    @Test
    fun shouldDisplayErrorIfPasswordMissingUpperCase() {
        // Arrange
        composeTestRule.setContent {
            MockAppNavigator()
        }
        navigateToResetPassword()

        // Act
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.passwordField)
            .performTextInput("test123$")
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.confirmPasswordField)
            .performTextInput("test123$")

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.passwordField)
            .assertTextContains(invalidPasswordError)
    }

    @Test
    fun shouldDisplayErrorIfPasswordMissingSpecialChar() {
        // Arrange
        composeTestRule.setContent {
            MockAppNavigator()
        }
        navigateToResetPassword()

        // Act
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.passwordField)
            .performTextInput("Test1234")
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.confirmPasswordField)
            .performTextInput("Test1234")

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.passwordField)
            .assertTextContains(invalidPasswordError)
    }

    @Test
        /**On successful password reset, user should be logged into app.*/
    fun shouldConfirmPasswordReset() {
        // Arrange
        coEvery { mockAuthSessionModel.sendVerificationCode(any()) } coAnswers {
            null
        }
        coEvery { mockAuthSessionModel.confirmResetPassword(any(), any(), any()) } coAnswers {
            null
        }
        coEvery { mockAuthSessionModel.signIn(any(), any()) } coAnswers {
            mockAuthStatus.postValue(AuthStatus.SIGNED_IN)
            mockUserId.postValue(email)
            null
        }

        composeTestRule.setContent {
            MockAppNavigator()
        }
        navigateToResetPassword()

        // Act
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.verificationCodeField)
            .performTextInput(verificationCode)
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.passwordField)
            .performTextInput(password)
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.confirmPasswordField)
            .performTextInput(password)
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.submitCodeButton)
            .performClick()
        composeTestRule.onNodeWithTag(Identifiers.Screens.PasswordChangeComplete.continueToAppButton)
            .performClick()
        composeTestRule.waitForIdle()

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Screens.Dashboard.title).assertIsDisplayed()

        // Auth methods invoked
        coVerify(exactly = 1) { mockAuthSessionModel.sendVerificationCode(email) }
        coVerify(exactly = 1) {
            mockAuthSessionModel.confirmResetPassword(
                email,
                password,
                verificationCode
            )
        }
        coVerify(exactly = 1) { mockAuthSessionModel.signIn(email, password) }

        // Metrics recorded
        coVerify(exactly = 1) { AnalyticsService.identify(email) }
        coVerify(exactly = 1) {
            AnalyticsService.track(
                Click(
                    elementId = Identifiers.Screens.PasswordChangeComplete.continueToAppButton,
                    type = ElementType.BUTTON,
                    name = "Continue to App"
                )
            )
        }
        coVerify(exactly = 1) {
            AnalyticsService.track(
                Click(
                    elementId = Identifiers.Screens.ResetPassword.submitCodeButton,
                    type = ElementType.BUTTON,
                    name = "Next"
                )
            )
        }
    }

    @Test
    fun shouldResendVerificationCode() {
        // Arrange
        coEvery { mockAuthSessionModel.sendVerificationCode(any()) } coAnswers {
            null
        }
        composeTestRule.setContent {
            MockAppNavigator()
        }
        navigateToResetPassword()

        // Act
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.resendCodeButton)
            .performClick()

        // Assert
        coVerify(exactly = 2) { mockAuthSessionModel.sendVerificationCode(email) }
        coVerify(exactly = 1) {
            AnalyticsService.track(
                Click(
                    elementId = Identifiers.Screens.ResetPassword.resendCodeButton,
                    type = ElementType.BUTTON,
                    name = "Resend Code"
                )
            )
        }
    }

    @Test
    fun shouldNavigateBack() {
        // Arrange
        coEvery { mockAuthSessionModel.sendVerificationCode(any()) } coAnswers {
            null
        }
        coEvery { mockAuthSessionModel.confirmResetPassword(any(), any(), any()) } coAnswers {
            null
        }

        composeTestRule.setContent {
            MockAppNavigator()
        }
        navigateToResetPassword()

        // Act
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.verificationCodeField)
            .performTextInput(verificationCode)
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.passwordField)
            .performTextInput(password)
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.confirmPasswordField)
            .performTextInput(password)
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.submitCodeButton)
            .performClick()

        // Assert
        Espresso.pressBack()
        composeTestRule.onNodeWithTag(Identifiers.Screens.ResetPassword.passwordField)
            .assertIsDisplayed()
    }

    @Test
    fun tappingChangeShouldNavigateToForgotPassword() {
        // Arrange
        coEvery { mockAuthSessionModel.sendVerificationCode(any()) } coAnswers {
            null
        }
        composeTestRule.setContent {
            MockAppNavigator()
        }
        navigateToResetPassword()

        // Act
        composeTestRule.onNode(hasTestTag(Identifiers.Screens.ResetPassword.changeEmailButton))
            .performTouchInput { click(percentOffset(.9f, .5f)) }

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Screens.ForgotPassword.title).assertIsDisplayed()
        coVerify(exactly = 1) {
            AnalyticsService.track(
                Click(
                    elementId = Identifiers.Screens.ResetPassword.changeEmailButton,
                    type = ElementType.BUTTON,
                    name = "Change"
                )
            )
        }
    }

    private fun navigateToResetPassword() {
        composeTestRule.onNodeWithTag(Identifiers.Screens.Welcome.signInButton).performClick()
        composeTestRule.onNodeWithTag(Identifiers.Screens.SignIn.forgotPasswordButton)
            .performClick()
        composeTestRule.onNodeWithTag(Identifiers.Screens.ForgotPassword.emailField)
            .performTextInput(email)
        composeTestRule.onNodeWithTag(Identifiers.Screens.ForgotPassword.sendCodeButton)
            .performClick()
    }

    @Composable
    private fun MockAppNavigator() {
        val providers = listOf(
            LocalAuthSession provides mockAuthSessionModel,
        )
        MockWithThemeAndProviders(providers) {
            AppNavigator()
        }
    }
}
