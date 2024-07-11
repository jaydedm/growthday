package com.growthday.growthday.models

import android.util.Log
import androidx.arch.core.executor.testing.InstantTaskExecutorRule
import com.amplifyframework.auth.AuthException
import com.amplifyframework.auth.AuthSession
import com.amplifyframework.auth.AuthUser
import com.amplifyframework.auth.AuthUserAttribute
import com.amplifyframework.auth.AuthUserAttributeKey
import com.amplifyframework.auth.cognito.AWSCognitoAuthPlugin
import com.amplifyframework.auth.cognito.exceptions.service.CodeExpiredException
import com.amplifyframework.auth.cognito.exceptions.service.InvalidParameterException
import com.amplifyframework.auth.cognito.exceptions.service.InvalidPasswordException
import com.amplifyframework.auth.cognito.options.AWSCognitoAuthSignInOptions
import com.amplifyframework.auth.cognito.options.AWSCognitoAuthSignUpOptions
import com.amplifyframework.auth.cognito.options.AuthFlowType
import com.amplifyframework.auth.exceptions.InvalidStateException
import com.amplifyframework.auth.options.AuthSignUpOptions
import com.amplifyframework.auth.result.AuthResetPasswordResult
import com.amplifyframework.auth.result.AuthSignInResult
import com.amplifyframework.auth.result.AuthSignOutResult
import com.amplifyframework.auth.result.AuthSignUpResult
import com.amplifyframework.kotlin.auth.KotlinAuthFacade
import com.amplifyframework.kotlin.core.Amplify
import io.mockk.coEvery
import io.mockk.coVerify
import io.mockk.every
import io.mockk.just
import io.mockk.mockk
import io.mockk.mockkObject
import io.mockk.mockkStatic
import io.mockk.runs
import io.mockk.unmockkAll
import io.mockk.verify
import junit.framework.Assert.assertEquals
import junit.framework.Assert.assertNotNull
import junit.framework.Assert.assertNull
import kotlinx.coroutines.runBlocking
import org.junit.After
import org.junit.Before
import org.junit.Rule
import org.junit.Test

class AuthSessionModelTest {

    // Define common mock values
    private lateinit var authSessionModel: AuthSessionModel
    private lateinit var mockAuth: KotlinAuthFacade
    private val email = "test@example.com"
    private val password = "password123"
    private val testUserId = "testUserId"
    private val mockSignInOptions = AWSCognitoAuthSignInOptions.builder()
        .authFlowType(AuthFlowType.USER_PASSWORD_AUTH)
        .build()
    private val mockSignupOptions = AWSCognitoAuthSignUpOptions.builder()
        .userAttributes(
            mutableListOf(
                AuthUserAttribute(AuthUserAttributeKey.email(), email),
            )
        )
        .clientMetadata(mapOf("bypassCaptcha" to "true"))
        .build()

    @get:Rule
    val instantExecutorRule = InstantTaskExecutorRule()

    @Before
    fun setUp() {
        mockAuth = mockk(relaxed = true)
        mockkStatic(Log::class)
        every { Log.e(any(), any()) } returns 0
        mockkStatic(Amplify::class)
        Amplify.addPlugin(AWSCognitoAuthPlugin())
        authSessionModel = AuthSessionModel(mockAuth)
    }

    @After
    fun tearDown() {
        unmockkAll()
    }

    @Test
    fun `initialize sets authStatus to SIGNED_IN and updates userId if session isSignedIn`(): Unit =
        runBlocking {
            // Arrange
            val mockAuthSession = mockk<AuthSession> {
                every { isSignedIn } returns true
            }
            val mockUser = mockk<AuthUser> {
                every { userId } returns testUserId
            }
            coEvery { mockAuth.fetchAuthSession() } returns mockAuthSession
            coEvery { mockAuth.getCurrentUser() } returns mockUser

            // Act
            authSessionModel.initialize()

            // Assert
            coVerify(exactly = 1) { mockAuth.fetchAuthSession() }
            coVerify(exactly = 1) { mockAuth.getCurrentUser() }
            assertEquals(AuthStatus.SIGNED_IN, authSessionModel.authStatus.value)
            assertEquals(testUserId, authSessionModel.userId.value)
        }

    @Test
    fun `initialize does not set userId or update authStatus if session isSignedIn is false`(): Unit =
        runBlocking {
            // Arrange
            val mockAuthSession = mockk<AuthSession> {
                every { isSignedIn } returns false
            }
            coEvery { mockAuth.fetchAuthSession() } returns mockAuthSession

            // Act
            authSessionModel.initialize()

            // Assert
            coVerify(exactly = 1) { mockAuth.fetchAuthSession() }
            coVerify(exactly = 0) { mockAuth.getCurrentUser() }
            assertEquals(AuthStatus.SIGNED_OUT, authSessionModel.authStatus.value)
            assertEquals(null, authSessionModel.userId.value)
        }

    @Test
    fun `initialize error sets authStatus to SIGNED_OUT and logs the error`(): Unit = runBlocking {
        // Arrange
        coEvery { mockAuth.fetchAuthSession() } throws AuthException(
            "Test exception",
            "Recovery Suggestion"
        )

        // Act
        authSessionModel.initialize()

        // Assert
        coVerify(exactly = 1) { mockAuth.fetchAuthSession() }
        coVerify(exactly = 0) { mockAuth.getCurrentUser() }
        assertEquals(AuthStatus.SIGNED_OUT, authSessionModel.authStatus.value)
        assertEquals(null, authSessionModel.userId.value)

        verify { Log.e(any(), match { it.contains("Failed to fetch auth session") }) }
    }

    @Test
    fun `signIn with valid credentials updates authStatus to SIGNED_IN`(): Unit = runBlocking {
        // Arrange
        mockInitialize()
        val mockSignInResult = mockk<AuthSignInResult> {
            every { isSignedIn } returns true
        }
        val mockUser = mockk<AuthUser> {
            every { userId } returns testUserId
        }
        coEvery { mockAuth.signIn(any(), any(), any()) } returns mockSignInResult
        coEvery { mockAuth.getCurrentUser() } returns mockUser

        // Act
        val error = authSessionModel.signIn(email, password)

        // Assert
        assertEquals(null, error)
        assertEquals(AuthStatus.SIGNED_IN, authSessionModel.authStatus.value)
        coVerify(exactly = 1) { mockAuth.getCurrentUser() }
        assertEquals(testUserId, authSessionModel.userId.value)
    }

    @Test
    fun `signIn with invalid credentials throws error and sets authStatus to SIGNED_OUT`(): Unit =
        runBlocking {
            // Arrange
            mockInitialize()

            coEvery { mockAuth.signIn(any(), any(), any()) } throws InvalidPasswordException(
                cause = Throwable("Invalid username or password")
            )

            // Act
            val error = authSessionModel.signIn("notauser@gmail.com", "test1234%")

            // Assert
            assertNotNull(error)
            assertEquals("Invalid username or password", error?.cause?.localizedMessage)
            assertEquals(AuthStatus.SIGNED_OUT, authSessionModel.authStatus.value)
            coVerify(exactly = 0) { mockAuth.getCurrentUser() }
            assertEquals(null, authSessionModel.userId.value)
        }

    @Test
    fun `signIn error does not update authStatus and logs error`(): Unit = runBlocking {
        // Arrange
        mockInitialize()
        coEvery { mockAuth.signIn(any(), any(), any()) } throws InvalidParameterException(
            cause = Throwable("One or more parameters are invalid (email, password)")
        )

        // Act
        val error = authSessionModel.signIn("email", "password")

        // Assert
        assertNotNull(error)
        assertEquals(
            "One or more parameters are invalid (email, password)",
            error?.cause?.localizedMessage
        )
        assertEquals(AuthStatus.SIGNED_OUT, authSessionModel.authStatus.value)
        coVerify(exactly = 0) { mockAuth.getCurrentUser() }
        assertEquals(null, authSessionModel.userId.value)
        verify { Log.e(any(), match { it.contains("Failed to sign in:") }) }
    }

    @Test
    fun `auth signUp is called with the correct sign up options and logs user in if successful`(): Unit =
        runBlocking {
            // Arrange
            mockInitialize()
            val mockSignUpResult = mockk<AuthSignUpResult> {
                every { isSignUpComplete } returns true
            }
            val mockSignInResult = mockk<AuthSignInResult> {
                every { isSignedIn } returns true
            }
            val mockUser = mockk<AuthUser> {
                every { userId } returns testUserId
            }
            coEvery { mockAuth.signUp(any(), any(), any()) } returns mockSignUpResult
            coEvery { mockAuth.signIn(any(), any(), any()) } returns mockSignInResult
            coEvery { mockAuth.getCurrentUser() } returns mockUser
            // Act
            val error = authSessionModel.signUp(email, password)

            // Assert
            assertNull(error)
            coVerify { mockAuth.signUp(email, password, mockSignupOptions) }
            coVerify(exactly = 1) { mockAuth.signIn(email, password, mockSignInOptions) }
            assertEquals(AuthStatus.SIGNED_IN, authSessionModel.authStatus.value)
            assertEquals(testUserId, authSessionModel.userId.value)
        }

    @Test
    fun `signUp does not sign user in if unsuccessful`(): Unit = runBlocking {
        // Arrange
        mockInitialize()

        // Act
        authSessionModel.signUp(email, password)

        // Assert
        coVerify(exactly = 0) { mockAuth.signIn(any(), any()) }
        assertEquals(AuthStatus.SIGNED_OUT, authSessionModel.authStatus.value)
        assertEquals(null, authSessionModel.userId.value)
    }

    @Test
    fun `signUp does not sign user in and logs error if one occurs`(): Unit = runBlocking {
        // Arrange
        coEvery { mockAuth.signUp(any(), any(), any()) } throws InvalidParameterException(
            cause = Throwable("Invalid parameter: username")
        )

        mockInitialize()

        // Act
        val error = authSessionModel.signUp(email, password)

        // Assert
        assertNotNull(error)
        assertEquals("Invalid parameter: username", error?.cause?.localizedMessage)
        coVerify(exactly = 0) { mockAuth.signIn(any(), any()) }
        assertEquals(AuthStatus.SIGNED_OUT, authSessionModel.authStatus.value)
        assertEquals(null, authSessionModel.userId.value)
        verify { Log.e(any(), match { it.contains("Failed to sign up:") }) }
    }

    @Test
    fun `signOut sets authStatus to SIGNED_OUT`(): Unit = runBlocking {
        // Arrange
        coEvery { mockAuth.signOut() } returns mockk<AuthSignOutResult>()

        // Act
        authSessionModel.signOut()

        // Assert
        coVerify(exactly = 1) { mockAuth.signOut() }
        assertEquals(null, authSessionModel.userId.value)
        assertEquals(AuthStatus.SIGNED_OUT, authSessionModel.authStatus.value)
    }

    @Test
    fun `sendVerificationCode returns null if Auth resetPassword did not throw an error`(): Unit =
        runBlocking {
            // Arrange
            coEvery {
                mockAuth.resetPassword(
                    any(),
                    any()
                )
            } returns mockk<AuthResetPasswordResult>()

            // Act
            val result = authSessionModel.sendVerificationCode("test@gmail.com")

            // Assert
            coVerify(exactly = 1) { mockAuth.resetPassword("test@gmail.com") }
            assertEquals(null, result)
        }

    @Test
    fun `sendVerificationCode returns error if one is thrown`(): Unit = runBlocking {
        // Arrange
        coEvery { mockAuth.resetPassword(any(), any()) } throws InvalidStateException(
            cause = Throwable("User does not exist")
        )

        // Act
        val error = authSessionModel.sendVerificationCode("test@gmail.com")

        // Assert
        assertNotNull(error)
        assertEquals("User does not exist", error?.cause?.localizedMessage)
        verify { Log.e(any(), match { it.contains("Password reset failed:") }) }
    }

    @Test
    fun `confirmResetPassword returns null if no error is thrown`(): Unit = runBlocking {
        // Arrange
        coEvery { mockAuth.confirmResetPassword(any(), any(), any()) } just runs

        // Act
        val error =
            authSessionModel.confirmResetPassword("test@gmail.com", "newPassword1$", "111111")

        // Assert
        assertNull(error)
    }

    @Test
    fun `confirmPassword logs and returns error if one is thrown`(): Unit = runBlocking {
        // Arrange
        coEvery { mockAuth.confirmResetPassword(any(), any(), any()) } throws CodeExpiredException(
            cause = Throwable("This verification code is no longer valid")
        )

        // Act
        val error =
            authSessionModel.confirmResetPassword("test@gmail.com", "newPassword1$", "111111")

        // Assert
        assertNotNull(error)
        assertEquals("This verification code is no longer valid", error?.cause?.localizedMessage)
        verify { Log.e(any(), match { it.contains("Failed to confirm password reset:") }) }
    }

    private suspend fun mockInitialize() {
        val mockAuthSession = mockk<AuthSession> {
            every { isSignedIn } returns false
        }
        coEvery { mockAuth.fetchAuthSession() } returns mockAuthSession

        authSessionModel.initialize()
    }
}
