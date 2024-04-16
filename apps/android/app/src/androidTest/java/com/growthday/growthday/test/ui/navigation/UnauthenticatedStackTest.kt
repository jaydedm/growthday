package com.growthday.growthday.test.ui.navigation

import androidx.compose.runtime.Composable
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextInput
import androidx.lifecycle.MutableLiveData
import androidx.test.espresso.Espresso
import com.growthday.growthday.LocalAuthSession
import com.growthday.growthday.test.ui.MockWithThemeAndProviders
import com.growthday.growthday.models.AuthSessionModel
import com.growthday.growthday.models.AuthStatus
import com.growthday.growthday.navigation.Screen
import com.growthday.growthday.navigation.UnauthenticatedStack
import com.growthday.growthday.services.analytics.AnalyticsService
import com.growthday.growthday.services.analytics.Click
import com.growthday.growthday.services.analytics.ElementType
import com.growthday.growthday.utils.Identifiers
import com.growthday.growthday.services.analytics.ElementVisible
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
        composeTestRule.onNodeWithTag(Identifiers.Screens.Welcome.signInButton).performClick()
        composeTestRule.onNodeWithTag(Identifiers.Screens.SignIn.freeTrialButton).performClick()

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Screens.SignUp.title).assertIsDisplayed()
        coVerify(exactly = 1) {
            AnalyticsService.track(
                Click(
                    elementId = Identifiers.Screens.SignIn.freeTrialButton,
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
        composeTestRule.onNodeWithTag(Identifiers.Screens.Welcome.signInButton).performClick()

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Screens.SignIn.title).assertIsDisplayed()
        coVerify(exactly = 1) {
            AnalyticsService.track(
                Click(
                    elementId = Identifiers.Screens.Welcome.signInButton,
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
        composeTestRule.onNodeWithTag(Identifiers.Screens.Welcome.signInButton).performClick()
        Espresso.pressBack()

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Screens.Welcome.title).assertIsDisplayed()

        // Act
        composeTestRule.onNodeWithTag(Identifiers.Screens.Welcome.signInButton).performClick()
        composeTestRule.onNodeWithTag(Identifiers.Nav.UnauthenticatedStack.backNavButton)
            .performClick()

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Screens.Welcome.title).assertIsDisplayed()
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
                    elementId = "${Identifiers.Screens.Welcome.carouselCard}-0",
                    type = ElementType.CARD,
                    parentId = Identifiers.Screens.Welcome.carousel,
                    parentName = Identifiers.Screens.Welcome.carousel.kebabToTitleCase(),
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
        composeTestRule.onNodeWithTag(Identifiers.Screens.Welcome.signInButton).performClick()
        composeTestRule.onNodeWithTag(Identifiers.Screens.SignIn.forgotPasswordButton)
            .performClick()

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Screens.ForgotPassword.title).assertIsDisplayed()
        coVerify(exactly = 1) {
            AnalyticsService.track(
                Click(
                    elementId = Identifiers.Screens.SignIn.forgotPasswordButton,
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
        composeTestRule.onNodeWithTag(Identifiers.Screens.Welcome.signInButton).performClick()
        composeTestRule.onNodeWithTag(Identifiers.Screens.SignIn.passwordField)
            .performTextInput("Testing1234!")
        composeTestRule.onNodeWithTag(Identifiers.SHOW_PASSWORD_ICON, useUnmergedTree = true)
            .assertIsDisplayed()
        composeTestRule.onNodeWithTag(Identifiers.TOGGLE_VISIBILITY_BUTTON).performClick()
        composeTestRule.onNodeWithTag(Identifiers.HIDE_PASSWORD_ICON, useUnmergedTree = true)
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

