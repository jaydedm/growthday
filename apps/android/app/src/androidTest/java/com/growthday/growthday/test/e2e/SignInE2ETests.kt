package com.growthday.growthday.test.e2e

import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onAllNodesWithTag
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextInput
import com.amplifyframework.kotlin.core.Amplify
import com.growthday.growthday.MainActivity
import com.growthday.growthday.models.AuthSessionModel
import com.growthday.growthday.test.utils.Skip
import kotlinx.coroutines.runBlocking
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import com.growthday.growthday.test.utils.SkipTestRunner
import com.growthday.growthday.utils.Identifiers
import org.junit.Before
import androidx.compose.ui.test.*
import kotlin.system.measureTimeMillis
import org.junit.Assert.assertTrue
import androidx.compose.ui.semantics.SemanticsProperties

@RunWith(SkipTestRunner::class)
class SignInE2ETests {

    @get:Rule
    val composeTestRule = createAndroidComposeRule<MainActivity>()
    private val timeoutMillis: Long = 1500L  // Increased timeout for more flexibility
    private lateinit var authSessionModel: AuthSessionModel

    @Before
    fun setUp() {
        authSessionModel = AuthSessionModel(Amplify.Auth)
        runBlocking {
            Amplify.Auth.signOut() // Ensure the user is signed out before each test
        }
        composeTestRule.activityRule.scenario.onActivity { activity ->
            activity.recreate() // Restart the activity to ensure a fresh state
        }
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

    private fun performSignIn(email: String, password: String) {
        composeTestRule.onNodeWithTag(Identifiers.Screens.Welcome.signInButton).performClick()
        composeTestRule.onNodeWithTag(Identifiers.Screens.SignIn.emailField).performTextInput(email)
        composeTestRule.onNodeWithTag(Identifiers.Screens.SignIn.passwordField).performTextInput(password)
        composeTestRule.onNodeWithTag(Identifiers.Screens.SignIn.submitButton).performClick()
    }

    private fun waitForAndAssertErrorMessage(errorMessage: String) {
        // Wait until the error message is displayed or timeout occurs
        composeTestRule.waitUntil(timeoutMillis = 5000) {
            composeTestRule.onAllNodesWithText(errorMessage)
                .fetchSemanticsNodes().isNotEmpty()
        }

        // Assert that the error message is displayed
        composeTestRule.onNodeWithText(errorMessage)
            .assertIsDisplayed()
    }

    @Test
    fun canSignInSuccessfully() {
        // Arrange
        val email = "cole+elrond_dev@growthday.com"
        val password = "Te\$t1234"

        // Act
        performSignIn(email, password)

        // Wait for the dashboard to load
        composeTestRule.waitUntil(timeoutMillis = 5000) {
            composeTestRule.onAllNodesWithTag(Identifiers.Nav.AuthenticatedStack.bottomNavItem + "Dashboard").fetchSemanticsNodes().isNotEmpty()
        }

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Nav.AuthenticatedStack.bottomNavItem + "Dashboard").assertExists()
        composeTestRule.onNodeWithTag(Identifiers.Nav.AuthenticatedStack.topAppBar).assertIsDisplayed()
        composeTestRule.onNodeWithTag(Identifiers.Nav.AuthenticatedStack.bottomNav).assertIsDisplayed()
    }

    @Skip("Skipping the test for error message when email is missing.")
    @Test
    fun canSeeErrorMessageWhenEmailIsMissing() {
        // Test for error message when email is missing
        // Note: Currently not implemented this way, it's implemented this way on iOS
    }

    @Skip("Skipping the test for error message when password is missing.")
    @Test
    fun canSeeErrorMessageWhenPasswordIsMissing() {
        // Test for error message when password is missing
        // Note: Currently not implemented this way, it's implemented this way on iOS
    }

    @Test
    fun canSeeErrorMessageWhenPasswordIsIncorrect() {
        // Arrange
        val email = "cole+elrond_dev@growthday.com"
        val password = "BadPassword"
        val errorMessage = "Incorrect username or password."

        // Act
        performSignIn(email, password)

        // Assert
        waitForAndAssertErrorMessage(errorMessage)
    }

    @Test
    fun canSeeErrorMessageWhenEmailIsIncorrect() {
        // Arrange
        val email = "cole+elrond_dev@growthday"
        val password = "Te\$t1234"
        val errorMessage = "Incorrect username or password."

        // Act
        performSignIn(email, password)

        // Assert
        waitForAndAssertErrorMessage(errorMessage)
    }

    @Skip("Skipping the test for displaying input fields and sign-in button.")
    @Test
    fun shouldDisplayInputFieldsAndSignInButton() {
        // Verify that the sign-in page displays input fields for the username and password
    }

    @Test
    fun shouldActivateSignInButtonWhenFieldsArePopulated() {
        // Arrange
        val email = "cole+elrond_dev@growthday.com"
        val password = "Te\$t1234"

        // Act
        composeTestRule.onNodeWithTag(Identifiers.Screens.Welcome.signInButton).performClick()

        // Assert: Initial state
        composeTestRule.onNodeWithTag(Identifiers.Screens.SignIn.submitButton)
            .assertIsNotEnabled()

        // Act: Fill in only the email field
        composeTestRule.onNodeWithTag(Identifiers.Screens.SignIn.emailField).performTextInput(email)

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Screens.SignIn.submitButton)
            .assertIsNotEnabled()

        // Act: Clear the email field and fill in only the password field
        composeTestRule.onNodeWithTag(Identifiers.Screens.SignIn.emailField).performTextClearance()
        composeTestRule.onNodeWithTag(Identifiers.Screens.SignIn.passwordField).performTextInput(password)

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Screens.SignIn.submitButton)
            .assertIsNotEnabled()

        // Act: Fill in both email and password fields
        composeTestRule.onNodeWithTag(Identifiers.Screens.SignIn.emailField).performTextInput(email)

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Screens.SignIn.submitButton)
            .assertIsEnabled()
    }

    @Test
    fun shouldTogglePasswordVisibility() {
        // Arrange
        val password = "TestPassword"

        // Act
        composeTestRule.onNodeWithTag(Identifiers.Screens.Welcome.signInButton).performClick()
        composeTestRule.onNodeWithTag(Identifiers.Screens.SignIn.passwordField).performTextInput(password)

        // Assert: Initial state
        composeTestRule.onNodeWithTag(Identifiers.Screens.SignIn.passwordField)
            .assert(hasText("••••••••••••"))

        // Act: Toggle visibility
        composeTestRule.onNodeWithTag("toggle-password-visible").performClick()

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Screens.SignIn.passwordField)
            .assert(hasText(password))

        // Act: Toggle visibility again
        composeTestRule.onNodeWithTag("toggle-password-visible").performClick()

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Screens.SignIn.passwordField)
            .assert(hasText("••••••••••••"))
    }

    @Test
    fun shouldDisplayPasswordRecoveryAndRegistrationLinks() {
        // Act
        composeTestRule.onNodeWithTag(Identifiers.Screens.Welcome.signInButton).performClick()

        // Assert
        composeTestRule.onNodeWithText("Forgot your password?")
            .assertExists()
        composeTestRule.onNodeWithText("Start your free trial")
            .assertExists()
    }

    @Skip("Skipping the test for adapting seamlessly across different screen sizes.")
    @Test
    fun shouldAdaptSeamlesslyAcrossDifferentScreenSizes() {
        // Ensure the sign-in page adapts seamlessly across different screen sizes
    }

    @Test
    fun shouldSignInUsingSocialMediaAccounts() {
        // Act
        composeTestRule.onNodeWithTag(Identifiers.Screens.Welcome.signInButton).performClick()

        // Assert
        composeTestRule.onNodeWithText("Continue with Google")
            .assertExists()
            .assertIsEnabled()
        composeTestRule.onNodeWithText("Continue with Facebook")
            .assertExists()
            .assertIsEnabled()
    }

    @Test
    fun shouldLoadSignInPageWithinAcceptableTime() {
        // Arrange
        val acceptableThreshold = 2000 // Example: 2000 milliseconds or 2 seconds

        // Act
        val loadTime = measureTimeMillis {
            composeTestRule.onNodeWithTag(Identifiers.Screens.Welcome.signInButton).performClick()
            composeTestRule.onNodeWithTag(Identifiers.Screens.SignIn.emailField)
                .assertExists()
        }

        // Assert
        assertTrue("SignIn page load time is too long: $loadTime ms", loadTime <= acceptableThreshold)
    }

    @Skip("Skipping the test for screen reader compatibility.")
    @Test
    fun shouldBeCompatibleWithScreenReaders() {
        // Act
        composeTestRule.onNodeWithTag(Identifiers.Screens.Welcome.signInButton).performClick()

        // Assert
        composeTestRule.onNodeWithTag(Identifiers.Screens.SignIn.emailField)
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.ContentDescription, listOf("Email Address")))
        composeTestRule.onNodeWithTag(Identifiers.Screens.SignIn.passwordField)
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.ContentDescription, listOf("Password")))
        composeTestRule.onNodeWithTag(Identifiers.Screens.SignIn.submitButton)
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.ContentDescription, listOf("Log in")))
        composeTestRule.onNodeWithText("Forgot your password?")
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.ContentDescription, listOf("Forgot your password link")))
        composeTestRule.onNodeWithText("Start your free trial")
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.ContentDescription, listOf("Start your free trial link")))
    }

    @Skip("Skipping the test for tracking interactions and events on the login page.")
    @Test
    fun shouldTrackInteractionsAndEventsOnLoginPage() {
        // Verify that interactions with the login page are tracked and monitored appropriately
    }
}
