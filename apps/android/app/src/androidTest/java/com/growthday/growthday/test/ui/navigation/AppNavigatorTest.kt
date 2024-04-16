package com.growthday.growthday.test.ui.navigation

import androidx.compose.runtime.Composable
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextInput
import androidx.lifecycle.MutableLiveData
import com.growthday.growthday.LocalAuthSession
import com.growthday.growthday.test.ui.MockWithThemeAndProviders
import com.growthday.growthday.models.AuthSessionModel
import com.growthday.growthday.models.AuthStatus
import com.growthday.growthday.navigation.AppNavigator
import com.growthday.growthday.navigation.Screen
import com.growthday.growthday.services.analytics.AnalyticsService
import com.growthday.growthday.services.analytics.ElementType
import com.growthday.growthday.services.analytics.ElementVisible
import com.growthday.growthday.utils.Identifiers
import com.growthday.growthday.utils.kebabToTitleCase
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

class AppNavigatorTest {
    // TODO: Reformat on commit configurable via gpt

    @get:Rule
    val composeTestRule = createComposeRule()

    private val mockAuthSessionModel = mockk<AuthSessionModel>(relaxed = true)
    private var mockAuthStatus = MutableLiveData(AuthStatus.INITIALIZING)
    private var mockUserId = MutableLiveData<String?>(null)

    @Before
    fun setUp() {
        mockkObject(AnalyticsService)
        mockAuthStatus.postValue(AuthStatus.INITIALIZING)
        every { mockAuthSessionModel.authStatus } returns mockAuthStatus
        every { mockAuthSessionModel.userId } returns mockUserId
    }

    @After
    fun tearDown() {
        unmockkObject(AnalyticsService)
    }

    @Test
    fun whenInitializing_ShowsLoadingIndicator() {
        // Arrange
        composeTestRule.setContent {
            MockAppNavigator()
        }

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.LOADING_INDICATOR).assertIsDisplayed()
    }

    @Test
    fun onSignOut_ShowsWelcomeScreen() {
        // Arrange
        mockAuthStatus.postValue(AuthStatus.SIGNED_OUT)
        composeTestRule.setContent {
            MockAppNavigator()
        }

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Screens.Welcome.title).assertIsDisplayed()
        coVerify(exactly = 1) {
            AnalyticsService.track(
                ElementVisible(
                    elementId = "${Identifiers.Screens.Welcome.carouselCard}-0",
                    parentId = Identifiers.Screens.Welcome.carousel,
                    parentName = Identifiers.Screens.Welcome.carousel.kebabToTitleCase(),
                    name = "Legendary Coaches and Speakers at Your Fingertips",
                    type = ElementType.CARD
                )
            )
        }
    }

    @Test
    fun whenSignedIn_ShowsMainAppNavigator() {
        // Arrange
        mockAuthStatus.postValue(AuthStatus.SIGNED_IN)
        composeTestRule.setContent {
            MockAppNavigator()
        }

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Nav.AuthenticatedStack.title).assertIsDisplayed()
    }

    @Test
    fun onSignInSuccess_GoToDashboard() {
        // Arrange
        mockAuthStatus.postValue(AuthStatus.SIGNED_OUT)
        val userId = "test-user-id"

        coEvery { mockAuthSessionModel.signIn(any(), any()) } coAnswers {
            mockAuthStatus.postValue(AuthStatus.SIGNED_IN)
            mockUserId.postValue(userId)
            null
        }

        composeTestRule.setContent {
            MockAppNavigator()
        }

        // Act
        composeTestRule.onNodeWithTag(Identifiers.Screens.Welcome.signInButton).performClick()
        composeTestRule.onNodeWithTag(Identifiers.Screens.SignIn.emailField)
            .performTextInput("test@test.com")
        composeTestRule.onNodeWithTag(Identifiers.Screens.SignIn.passwordField)
            .performTextInput("Testing1234!")
        composeTestRule.onNodeWithTag(Identifiers.Screens.SignIn.submitButton).performClick()
        composeTestRule.waitForIdle()

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Nav.AuthenticatedStack.topAppBar)
            .assertIsDisplayed()
        composeTestRule.onNodeWithTag(Identifiers.Nav.AuthenticatedStack.bottomNav)
            .assertIsDisplayed()
        coVerify(exactly = 1) { AnalyticsService.identify(userId) }
    }

    @Test
    fun onSignOut_GoToWelcomeScreen() {
        // Arrange
        val testTag = "${Identifiers.Nav.AuthenticatedStack.bottomNavItem}${Screen.Menu.route}"
        mockAuthStatus.postValue(AuthStatus.SIGNED_IN)

        coEvery { mockAuthSessionModel.signOut() } coAnswers {
            mockAuthStatus.postValue(AuthStatus.SIGNED_OUT)
            mockUserId.postValue(null)
        }

        composeTestRule.setContent {
            MockAppNavigator()
        }

        // Act
        composeTestRule.onNodeWithTag(testTag).performClick()
        composeTestRule.onNodeWithTag(Identifiers.Screens.Menu.signOutButton).performClick()
        composeTestRule.waitForIdle()

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Screens.Welcome.title).assertIsDisplayed()
        coVerify(exactly = 1) { mockAuthSessionModel.signOut() }
        coVerify(exactly = 1) { AnalyticsService.reset() }
        coVerify(exactly = 1) {
            AnalyticsService.track(
                ElementVisible(
                    elementId = "${Identifiers.Screens.Welcome.carouselCard}-0",
                    parentId = Identifiers.Screens.Welcome.carousel,
                    parentName = Identifiers.Screens.Welcome.carousel.kebabToTitleCase(),
                    name = "Legendary Coaches and Speakers at Your Fingertips",
                    type = ElementType.CARD
                )
            )
        }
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

