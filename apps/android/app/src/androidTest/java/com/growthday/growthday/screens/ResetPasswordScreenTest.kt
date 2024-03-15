package com.growthday.growthday.screens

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
    private val mockAnalytics = mockk<AnalyticsService>(relaxed = true)

    private var mockAuthStatus = MutableLiveData(AuthStatus.SIGNED_OUT)
    private var mockUserId = MutableLiveData<String?>(null)

    @Before
    fun setUp() {
        every { mockAuthSessionModel.authStatus } returns mockAuthStatus
        every { mockAuthSessionModel.userId } returns mockUserId
        coEvery { mockAuthSessionModel.sendVerificationCode(any()) } coAnswers {
            null
        }
        coEvery { mockAnalytics.identify(any()) } just Runs
        coEvery { mockAnalytics.track(any(), any()) } just Runs
        coEvery { mockAnalytics.screen(any()) } just Runs
        coEvery { mockAnalytics.track(any(), any()) } just Runs
    }

    @Test
    fun buttonDisabledWhenNoCodeProvided() {
        // Arrange
        composeTestRule.setContent {
            MockAppNavigator()
        }
        navigateToResetPassword()

        // Act
        composeTestRule.onNodeWithTag(TestTags.Inputs.PASSWORD).performTextInput(password)
        composeTestRule.onNodeWithTag(TestTags.Inputs.CONFIRM_NEW_PASSWORD)
            .performTextInput(password)

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Buttons.RESET_PASSWORD_SUBMIT).assertIsNotEnabled()
    }

    @Test
    fun buttonDisabledPasswordsDoNotMatch() {
        // Arrange
        composeTestRule.setContent {
            MockAppNavigator()
        }
        navigateToResetPassword()

        // Act
        composeTestRule.onNodeWithTag(TestTags.Inputs.PASSWORD).performTextInput(password)
        composeTestRule.onNodeWithTag(TestTags.Inputs.CONFIRM_NEW_PASSWORD)
            .performTextInput("Test123")

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Buttons.RESET_PASSWORD_SUBMIT).assertIsNotEnabled()
        composeTestRule.onNodeWithTag(TestTags.Inputs.PASSWORD)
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
        composeTestRule.onNodeWithTag(TestTags.Inputs.PASSWORD).performTextInput("nope")
        composeTestRule.onNodeWithTag(TestTags.Inputs.CONFIRM_NEW_PASSWORD).performTextInput("nope")
        composeTestRule.waitForIdle()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Buttons.RESET_PASSWORD_SUBMIT).assertIsNotEnabled()
        composeTestRule.onNodeWithTag(TestTags.Inputs.PASSWORD)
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
        composeTestRule.onNodeWithTag(TestTags.Inputs.VERIFICATION_CODE)
            .performTextInput(verificationCode)
        composeTestRule.onNodeWithTag(TestTags.Inputs.PASSWORD).performTextInput(password)
        composeTestRule.onNodeWithTag(TestTags.Inputs.CONFIRM_NEW_PASSWORD)
            .performTextInput(password)
        composeTestRule.onNodeWithTag(TestTags.Buttons.RESET_PASSWORD_SUBMIT).performClick()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Inputs.VERIFICATION_CODE)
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
        composeTestRule.onNodeWithTag(TestTags.Inputs.VERIFICATION_CODE)
            .performTextInput(verificationCode)
        composeTestRule.onNodeWithTag(TestTags.Inputs.PASSWORD).performTextInput(password)
        composeTestRule.onNodeWithTag(TestTags.Inputs.CONFIRM_NEW_PASSWORD)
            .performTextInput(password)
        composeTestRule.onNodeWithTag(TestTags.Buttons.RESET_PASSWORD_SUBMIT).performClick()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Inputs.VERIFICATION_CODE)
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
        composeTestRule.onNodeWithTag(TestTags.Inputs.VERIFICATION_CODE)
            .performTextInput(verificationCode)
        composeTestRule.onNodeWithTag(TestTags.Inputs.PASSWORD).performTextInput(password)
        composeTestRule.onNodeWithTag(TestTags.Inputs.CONFIRM_NEW_PASSWORD)
            .performTextInput(password)
        composeTestRule.onNodeWithTag(TestTags.Buttons.RESET_PASSWORD_SUBMIT).performClick()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Inputs.VERIFICATION_CODE)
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
        composeTestRule.onNodeWithTag(TestTags.Inputs.PASSWORD).performTextInput("Test1$")
        composeTestRule.onNodeWithTag(TestTags.Inputs.CONFIRM_NEW_PASSWORD)
            .performTextInput("Test1$")

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Inputs.PASSWORD)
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
        composeTestRule.onNodeWithTag(TestTags.Inputs.PASSWORD).performTextInput("Testabc$")
        composeTestRule.onNodeWithTag(TestTags.Inputs.CONFIRM_NEW_PASSWORD)
            .performTextInput("Testabc$")

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Inputs.PASSWORD)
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
        composeTestRule.onNodeWithTag(TestTags.Inputs.PASSWORD).performTextInput("TEST123$")
        composeTestRule.onNodeWithTag(TestTags.Inputs.CONFIRM_NEW_PASSWORD)
            .performTextInput("TEST123$")

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Inputs.PASSWORD)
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
        composeTestRule.onNodeWithTag(TestTags.Inputs.PASSWORD).performTextInput("test123$")
        composeTestRule.onNodeWithTag(TestTags.Inputs.CONFIRM_NEW_PASSWORD)
            .performTextInput("test123$")

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Inputs.PASSWORD)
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
        composeTestRule.onNodeWithTag(TestTags.Inputs.PASSWORD).performTextInput("Test1234")
        composeTestRule.onNodeWithTag(TestTags.Inputs.CONFIRM_NEW_PASSWORD)
            .performTextInput("Test1234")

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Inputs.PASSWORD)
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
        composeTestRule.onNodeWithTag(TestTags.Inputs.VERIFICATION_CODE)
            .performTextInput(verificationCode)
        composeTestRule.onNodeWithTag(TestTags.Inputs.PASSWORD).performTextInput(password)
        composeTestRule.onNodeWithTag(TestTags.Inputs.CONFIRM_NEW_PASSWORD)
            .performTextInput(password)
        composeTestRule.onNodeWithTag(TestTags.Buttons.RESET_PASSWORD_SUBMIT).performClick()
        composeTestRule.onNodeWithTag(TestTags.Buttons.CONTINUE_TO_APP).performClick()
        composeTestRule.waitForIdle()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Screens.DASHBOARD).assertIsDisplayed()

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
        coVerify(exactly = 1) { mockAnalytics.identify(email) }
        coVerify(exactly = 1) {
            mockAnalytics.track(
                AnalyticsEvent.Click,
                ClickProperties(
                    id = TestTags.Buttons.CONTINUE_TO_APP,
                    parentId = TestTags.Screens.PASSWORD_CHANGE_COMPLETE,
                    type = ElementType.BUTTON,
                    name = "Continue to App"
                )
            )
        }
        coVerify(exactly = 1) {
            mockAnalytics.track(
                AnalyticsEvent.Click,
                ClickProperties(
                    id = TestTags.Buttons.RESET_PASSWORD_SUBMIT,
                    parentId = TestTags.Screens.RESET_PASSWORD,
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
        composeTestRule.onNodeWithTag(TestTags.Buttons.SEND_VERIFICATION_CODE).performClick()

        // Assert
        coVerify(exactly = 2) { mockAuthSessionModel.sendVerificationCode(email) }
        coVerify(exactly = 1) {
            mockAnalytics.track(
                AnalyticsEvent.Click,
                ClickProperties(
                    id = TestTags.Buttons.SEND_VERIFICATION_CODE,
                    parentId = TestTags.Screens.RESET_PASSWORD,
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
        composeTestRule.onNodeWithTag(TestTags.Inputs.VERIFICATION_CODE)
            .performTextInput(verificationCode)
        composeTestRule.onNodeWithTag(TestTags.Inputs.PASSWORD).performTextInput(password)
        composeTestRule.onNodeWithTag(TestTags.Inputs.CONFIRM_NEW_PASSWORD)
            .performTextInput(password)
        composeTestRule.onNodeWithTag(TestTags.Buttons.RESET_PASSWORD_SUBMIT).performClick()

        // Assert
        Espresso.pressBack()
        composeTestRule.onNodeWithTag(TestTags.Inputs.PASSWORD).assertIsDisplayed()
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
        composeTestRule.onNode(hasTestTag(TestTags.Buttons.RESET_PASSWORD_CHANGE_BUTTON))
            .performTouchInput { click(percentOffset(.9f, .5f)) }

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Screens.FORGOT_PASSWORD).assertIsDisplayed()
        coVerify(exactly = 1) {
            mockAnalytics.track(
                AnalyticsEvent.Click,
                ClickProperties(
                    id = TestTags.Buttons.RESET_PASSWORD_CHANGE_BUTTON,
                    parentId = TestTags.Screens.RESET_PASSWORD,
                    type = ElementType.BUTTON,
                    name = "Change"
                )
            )
        }
    }

    private fun navigateToResetPassword() {
        composeTestRule.onNodeWithTag(TestTags.Buttons.SIGN_IN).performClick()
        composeTestRule.onNodeWithTag(TestTags.Buttons.FORGOT_PASSWORD).performClick()
        composeTestRule.onNodeWithTag(TestTags.Inputs.EMAIL).performTextInput(email)
        composeTestRule.onNodeWithTag(TestTags.Buttons.SEND_VERIFICATION_CODE).performClick()
    }

    @Composable
    private fun MockAppNavigator() {
        val providers = listOf(
            LocalAuthSession provides mockAuthSessionModel,
            LocalAnalyticsService provides mockAnalytics
        )
        MockWithThemeAndProviders(providers) {
            AppNavigator()
        }
    }
}
