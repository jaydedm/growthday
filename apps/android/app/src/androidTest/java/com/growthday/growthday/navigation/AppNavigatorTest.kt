package com.growthday.growthday.navigation

import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextInput
import androidx.lifecycle.MutableLiveData
import com.growthday.growthday.LocalAuthSession
import com.growthday.growthday.models.AuthSessionModel
import com.growthday.growthday.models.AuthStatus
import com.growthday.growthday.styles.GrowthDayTheme
import com.growthday.growthday.utils.TestTags
import io.mockk.coEvery
import io.mockk.every
import io.mockk.mockk
import org.junit.Before
import org.junit.Rule
import org.junit.Test

class AppNavigatorTest {
    // TODO: Reformat on commit configurable via gpt

    @get:Rule
    val composeTestRule = createComposeRule()

    private val mockAuthSessionModel = mockk<AuthSessionModel>(relaxed = true)
    private var mockAuthStatus = MutableLiveData(AuthStatus.INITIALIZING)
    private var mockUserId = MutableLiveData("testUserId")

    @Before
    fun setUp() {
        mockAuthStatus.postValue(AuthStatus.INITIALIZING)
        every { mockAuthSessionModel.authStatus } returns mockAuthStatus
        every { mockAuthSessionModel.userId } returns mockUserId
    }

    @Test
    fun appNavigator_WhenInitializing_ShowsLoadingIndicator() {
        // Arrange
        composeTestRule.setContent {
            MockAppNavigator()
        }

        // Assert
        composeTestRule.onNodeWithTag(TestTags.LOADING_INDICATOR).assertIsDisplayed()
    }

    @Test
    fun appNavigator_WhenSignOut_ShowsSignIn() {
        // Arrange
        mockAuthStatus.postValue(AuthStatus.SIGNED_OUT)
        composeTestRule.setContent {
            MockAppNavigator()
        }

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Screens.SIGN_IN).assertIsDisplayed()
    }

    @Test
    fun appNavigator_WhenSignedIn_ShowsMainAppNavigator() {
        // Arrange
        mockAuthStatus.postValue(AuthStatus.SIGNED_IN)
        composeTestRule.setContent {
            MockAppNavigator()
        }

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Nav.AUTH_STACK).assertIsDisplayed()
    }

    @Test
    fun appNavigator_OnSignInSuccess_GoToDashboard() {
        // Arrange
        mockAuthStatus.postValue(AuthStatus.SIGNED_OUT)

        coEvery { mockAuthSessionModel.signIn(any(), any()) } coAnswers {
            mockAuthStatus.postValue(AuthStatus.SIGNED_IN)
        }

        composeTestRule.setContent {
            MockAppNavigator()
        }

        // Act
        composeTestRule.onNodeWithTag(TestTags.Inputs.SIGN_IN_EMAIL)
            .performTextInput("test@test.com")
        composeTestRule.onNodeWithTag(TestTags.Inputs.SIGN_IN_PASSWORD)
            .performTextInput("Testing1234!")
        composeTestRule.onNodeWithTag(TestTags.Buttons.SIGN_IN_BUTTON).performClick()
        composeTestRule.waitForIdle()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Nav.TOP_APP_BAR).assertIsDisplayed()
        composeTestRule.onNodeWithTag(TestTags.Nav.BOTTOM_NAV).assertIsDisplayed()
    }

    @Test
    fun appNavigator_OnSignOut_GoToSignIn() {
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
        composeTestRule.onNodeWithTag("${TestTags.Nav.BOTTOM_NAV_ITEM}menu").performClick()
        composeTestRule.onNodeWithTag(TestTags.Buttons.SIGN_OUT_BUTTON).performClick()
        composeTestRule.waitForIdle()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Screens.SIGN_IN).assertIsDisplayed()
    }

    @Composable
    private fun MockAppNavigator() {
        GrowthDayTheme {
            Surface(
                modifier = Modifier.fillMaxSize(),
                color = MaterialTheme.colorScheme.background
            ) {
                CompositionLocalProvider(LocalAuthSession provides mockAuthSessionModel) {
                    AppNavigator()
                }
            }
        }
    }
}

