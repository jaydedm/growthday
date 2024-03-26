package com.growthday.growthday.navigation

import androidx.compose.runtime.Composable
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextInput
import androidx.lifecycle.MutableLiveData
import com.growthday.growthday.LocalAuthSession
import com.growthday.growthday.MockWithThemeAndProviders
import com.growthday.growthday.models.AuthSessionModel
import com.growthday.growthday.models.AuthStatus
import com.growthday.growthday.services.analytics.AnalyticsService
import com.growthday.growthday.services.analytics.ElementType
import com.growthday.growthday.services.analytics.ElementVisible
import com.growthday.growthday.utils.TestTags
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
        composeTestRule.onNodeWithTag(TestTags.LOADING_INDICATOR).assertIsDisplayed()
    }

    @Test
    fun onSignOut_ShowsWelcomeScreen() {
        // Arrange
        mockAuthStatus.postValue(AuthStatus.SIGNED_OUT)
        composeTestRule.setContent {
            MockAppNavigator()
        }

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Screens.WELCOME).assertIsDisplayed()
        coVerify(exactly = 1) {
            AnalyticsService.track(
                ElementVisible(
                    elementId = "carousel-card-0",
                    parentId = "welcome-screen-carousel",
                    parentName = "Welcome Screen Carousel",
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
        composeTestRule.onNodeWithTag(TestTags.Nav.AUTH_STACK).assertIsDisplayed()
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
        composeTestRule.onNodeWithTag(TestTags.Buttons.SIGN_IN).performClick()
        composeTestRule.onNodeWithTag(TestTags.Inputs.EMAIL)
            .performTextInput("test@test.com")
        composeTestRule.onNodeWithTag(TestTags.Inputs.PASSWORD)
            .performTextInput("Testing1234!")
        composeTestRule.onNodeWithTag(TestTags.Buttons.SIGN_IN).performClick()
        composeTestRule.waitForIdle()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Nav.TOP_APP_BAR).assertIsDisplayed()
        composeTestRule.onNodeWithTag(TestTags.Nav.BOTTOM_NAV).assertIsDisplayed()
        coVerify(exactly = 1) { AnalyticsService.identify(userId) }
    }

    @Test
    fun onSignOut_GoToWelcomeScreen() {
        // Arrange
        mockAuthStatus.postValue(AuthStatus.SIGNED_IN)

        coEvery { mockAuthSessionModel.signOut() } coAnswers {
            mockAuthStatus.postValue(AuthStatus.SIGNED_OUT)
            mockUserId.postValue(null)
        }

        composeTestRule.setContent {
            MockAppNavigator()
        }

        // Act
        composeTestRule.onNodeWithTag("${TestTags.Nav.BOTTOM_NAV_ITEM}${Screen.Menu.route}")
            .performClick()
        composeTestRule.onNodeWithTag(TestTags.Buttons.SIGN_OUT).performClick()
        composeTestRule.waitForIdle()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Screens.WELCOME).assertIsDisplayed()
        coVerify(exactly = 1) { mockAuthSessionModel.signOut() }
        coVerify(exactly = 1) { AnalyticsService.reset() }
        coVerify(exactly = 1) {
            AnalyticsService.track(
                ElementVisible(
                    elementId = "carousel-card-0",
                    parentId = "welcome-screen-carousel",
                    parentName = "Welcome Screen Carousel",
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

