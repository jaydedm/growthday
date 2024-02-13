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
import androidx.lifecycle.MutableLiveData
import com.growthday.growthday.LocalAuthSession
import com.growthday.growthday.models.AuthSessionModel
import com.growthday.growthday.models.AuthStatus
import com.growthday.growthday.styles.GrowthDayTheme
import com.growthday.growthday.utils.TestTags
import io.mockk.every
import io.mockk.mockk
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
        every { mockAuthSessionModel.authStatus } returns mockAuthStatus
        every { mockAuthSessionModel.userId } returns mockUserId
    }

    @Test
    fun shouldNavigateToSignUpScreen() {
        // Arrange
        composeTestRule.setContent {
            MockUnauthenticatedNavigator()
        }

        // Act
        composeTestRule.onNodeWithTag(TestTags.Nav.REGISTER_BUTTON).performClick()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Screens.SIGN_UP).assertIsDisplayed()
    }

    @Test
    fun shouldNavigateToSignInScreen() {
        // Arrange
        composeTestRule.setContent {
            MockUnauthenticatedNavigator()
        }
        composeTestRule.onNodeWithTag(TestTags.Nav.REGISTER_BUTTON).performClick()


        // Act
        composeTestRule.onNodeWithTag(TestTags.Nav.BACK_TO_SIGN_IN).performClick()

        // Assert
        composeTestRule.onNodeWithTag(TestTags.Screens.SIGN_IN).assertIsDisplayed()
    }

    @Composable
    fun MockUnauthenticatedNavigator() {
        GrowthDayTheme {
            Surface(
                modifier = Modifier.fillMaxSize(),
                color = MaterialTheme.colorScheme.background
            ) {
                CompositionLocalProvider(LocalAuthSession provides mockAuthSessionModel) {
                    UnauthenticatedStack()
                }
            }
        }
    }
}