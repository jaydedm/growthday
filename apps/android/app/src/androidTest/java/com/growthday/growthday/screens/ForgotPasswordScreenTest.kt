package com.growthday.growthday.screens

import androidx.compose.runtime.Composable
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.assertTextContains
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextInput
import androidx.lifecycle.MutableLiveData
import com.amplifyframework.auth.cognito.exceptions.service.LimitExceededException
import com.growthday.growthday.LocalAuthSession
import com.growthday.growthday.MockWithThemeAndProviders
import com.growthday.growthday.models.AuthSessionModel
import com.growthday.growthday.models.AuthStatus
import com.growthday.growthday.navigation.AppNavigator
import com.growthday.growthday.utils.TestTags
import io.mockk.coEvery
import io.mockk.coVerify
import io.mockk.every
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
    private var mockAuthStatus = MutableLiveData(AuthStatus.SIGNED_OUT)
    private var mockUserId = MutableLiveData<String?>(null)

    @Before
    fun setUp() {
        every { mockAuthSessionModel.authStatus } returns mockAuthStatus
        every { mockAuthSessionModel.userId } returns mockUserId
    }

    @Test
    fun buttonsAreDisabledWhenInvalidEmail() {
        // Arrange
        composeTestRule.setContent {
            MockAppNavigator()
        }
        composeTestRule.onNodeWithTag(TestTags.Buttons.FORGOT_PASSWORD_BUTTON).performClick()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Buttons.FORGOT_PASSWORD_SEND_CODE)
            .assertIsNotEnabled()
        composeTestRule.onNodeWithTag(TestTags.Buttons.FORGOT_PASSWORD_HAVE_CODE)
            .assertIsNotEnabled()

        // Act
        composeTestRule.onNodeWithTag(TestTags.Inputs.FORGOT_PASSWORD_EMAIL_FIELD)
            .performTextInput("nope")

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Buttons.FORGOT_PASSWORD_SEND_CODE)
            .assertIsNotEnabled()
        composeTestRule.onNodeWithTag(TestTags.Buttons.FORGOT_PASSWORD_HAVE_CODE)
            .assertIsNotEnabled()
        composeTestRule.onNodeWithTag(TestTags.Inputs.FORGOT_PASSWORD_EMAIL_FIELD)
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
        composeTestRule.onNodeWithTag(TestTags.Buttons.FORGOT_PASSWORD_BUTTON).performClick()

        // Act
        composeTestRule.onNodeWithTag(TestTags.Inputs.FORGOT_PASSWORD_EMAIL_FIELD)
            .performTextInput("test@gmail.com")
        composeTestRule.onNodeWithTag(TestTags.Buttons.FORGOT_PASSWORD_SEND_CODE).performClick()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Inputs.FORGOT_PASSWORD_EMAIL_FIELD)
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
        composeTestRule.onNodeWithTag(TestTags.Buttons.FORGOT_PASSWORD_BUTTON).performClick()

        // Act
        composeTestRule.onNodeWithTag(TestTags.Inputs.FORGOT_PASSWORD_EMAIL_FIELD)
            .performTextInput(email)
        composeTestRule.onNodeWithTag(TestTags.Buttons.FORGOT_PASSWORD_SEND_CODE).performClick()

        // Assert
        coVerify { mockAuthSessionModel.sendVerificationCode(email) }
    }

    @Test
    fun haveCodeButtonShouldNavigateToConfirmation() {
        // Arrange
        composeTestRule.setContent {
            MockAppNavigator()
        }
        composeTestRule.onNodeWithTag(TestTags.Buttons.FORGOT_PASSWORD_BUTTON).performClick()

        // Act
        composeTestRule.onNodeWithTag(TestTags.Inputs.FORGOT_PASSWORD_EMAIL_FIELD).performTextInput(email)
        composeTestRule.onNodeWithTag(TestTags.Buttons.FORGOT_PASSWORD_HAVE_CODE).performClick()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Screens.RESET_PASSWORD).assertIsDisplayed()
        coVerify(exactly = 0) { mockAuthSessionModel.sendVerificationCode(any()) }
    }

    @Composable
    private fun MockAppNavigator() {
        val providers = listOf(LocalAuthSession provides mockAuthSessionModel)
        MockWithThemeAndProviders(providers) {
            AppNavigator()
        }
    }
}
