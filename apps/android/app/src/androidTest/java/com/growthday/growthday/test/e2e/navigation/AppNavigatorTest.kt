package com.growthday.growthday.test.e2e.navigation

import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.*
import com.growthday.growthday.models.AuthSessionModel
import com.growthday.growthday.utils.Identifiers
import com.amplifyframework.kotlin.core.Amplify
import com.growthday.growthday.MainActivity
import org.junit.Rule
import org.junit.Test
import org.junit.Before

class AppNavigatorE2ETest {

    @get:Rule
    val composeTestRule = createAndroidComposeRule<MainActivity>()
    private val timeoutMillis: Long = 1500L  // Increased timeout for more flexibility
    private lateinit var authSessionModel: AuthSessionModel

    @Before
    fun setUp() {
        authSessionModel = AuthSessionModel(Amplify.Auth)
        waitForLoad(Identifiers.Screens.Welcome.signInButton)  // Example node to wait for
    }

    private fun waitForLoad(nodeTag: String) {
        composeTestRule.waitUntil(timeoutMillis) {
            try {
                composeTestRule.onNodeWithTag(nodeTag).assertIsDisplayed()
                true // Node is displayed
            } catch (e: AssertionError) {
                false // Node is not displayed yet
            }
        }
    }

    @Test
    fun onSignInSuccess_GoToDashboard() {
        //Act: Perform the actual sign-in using the UI
        composeTestRule.onNodeWithTag(Identifiers.Screens.Welcome.signInButton).performClick()
        composeTestRule.onNodeWithTag(Identifiers.Screens.SignIn.emailField).performTextInput("cole+elrond_dev@growthday.com")
        composeTestRule.onNodeWithTag(Identifiers.Screens.SignIn.passwordField).performTextInput("Te\$t1234")
        composeTestRule.onNodeWithTag(Identifiers.Screens.SignIn.submitButton).performClick()

        waitForLoad(Identifiers.Nav.AuthenticatedStack.topAppBar)  // Wait for the dashboard to load

        // Assert: Verify that the dashboard or the next expected screen is displayed
        composeTestRule.onNodeWithTag(Identifiers.Nav.AuthenticatedStack.topAppBar).assertIsDisplayed()
        composeTestRule.onNodeWithTag(Identifiers.Nav.AuthenticatedStack.bottomNav).assertIsDisplayed()
    }
}
