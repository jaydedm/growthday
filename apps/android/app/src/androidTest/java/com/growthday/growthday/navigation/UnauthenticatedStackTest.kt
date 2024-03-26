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
import com.growthday.growthday.services.analytics.AnalyticsService
import com.growthday.growthday.services.analytics.Click
import com.growthday.growthday.services.analytics.ElementType
import com.growthday.growthday.services.analytics.ElementVisible
import com.growthday.growthday.utils.TestTags
import com.growthday.growthday.utils.kebabToTitleCase
import io.mockk.coVerify
import io.mockk.coVerifyOrder
import io.mockk.every
import io.mockk.mockk
import io.mockk.mockkObject
import io.mockk.unmockkObject
import org.junit.After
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
        mockkObject(AnalyticsService)
        every { mockAuthSessionModel.authStatus } returns mockAuthStatus
        every { mockAuthSessionModel.userId } returns mockUserId
    }

    @After
    fun tearDown() {
        unmockkObject(AnalyticsService)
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
            AnalyticsService.track(
                Click(
                    elementId = TestTags.Buttons.FREE_TRIAL,
                    type = ElementType.BUTTON,
                    name = "Start your free trial"
                )
            )
        }
        coVerify(exactly = 1) {
            AnalyticsService.screen(Screen.SignUp.route)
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
            AnalyticsService.track(
                Click(
                    elementId = TestTags.Buttons.SIGN_IN,
                    type = ElementType.BUTTON,
                    name = "Sign In"
                )
            )
        }
        coVerify(exactly = 1) {
            AnalyticsService.screen(Screen.SignIn.route)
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
    fun welcomeScreen_ScreenEventTriggeredBeforeElementVisible() {
        // Arrange
        composeTestRule.setContent {
            MockUnauthenticatedStack()
        }

        // Assert
        coVerifyOrder {
            AnalyticsService.screen(Screen.Welcome.route)
            AnalyticsService.track(
                ElementVisible(
                    elementId = "carousel-card-0",
                    type = ElementType.CARD,
                    parentId = TestTags.Carousels.WELCOME,
                    parentName = TestTags.Carousels.WELCOME.kebabToTitleCase(),
                    name = "Legendary Coaches and Speakers at Your Fingertips"
                )
            )
        }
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
            AnalyticsService.track(
                Click(
                    elementId = TestTags.Buttons.FORGOT_PASSWORD,
                    type = ElementType.BUTTON,
                    name = "Forgot your password?"
                )
            )
        }
        coVerify(exactly = 1) {
            AnalyticsService.screen(Screen.ForgotPassword.route)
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
        )
        MockWithThemeAndProviders(providers) {
            UnauthenticatedStack()
        }
    }
}

