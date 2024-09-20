package com.growthday.models

import android.app.Activity
import android.util.Log
import androidx.lifecycle.MutableLiveData
import com.amplifyframework.api.aws.auth.CognitoJWTParser
import com.amplifyframework.auth.AuthException
import com.amplifyframework.auth.AuthProvider
import com.amplifyframework.auth.AuthUser
import com.amplifyframework.auth.AuthUserAttribute
import com.amplifyframework.auth.AuthUserAttributeKey
import com.amplifyframework.auth.cognito.AWSCognitoAuthSession
import com.amplifyframework.auth.cognito.options.AWSCognitoAuthSignInOptions
import com.amplifyframework.auth.cognito.options.AWSCognitoAuthSignUpOptions
import com.amplifyframework.auth.cognito.options.AuthFlowType
import com.amplifyframework.auth.result.AuthUpdateAttributeResult
import com.amplifyframework.kotlin.auth.KotlinAuthFacade
import com.amplifyframework.kotlin.core.Amplify


class AuthSessionModel(private val auth: KotlinAuthFacade = Amplify.Auth) {
    companion object {
        suspend fun getUser(): AuthUser {
            return Amplify.Auth.getCurrentUser()
        }
    }

    private val tag = "AuthSessionModel"

    val authStatus = MutableLiveData(AuthStatus.INITIALIZING)
    val userId = MutableLiveData<String?>(null)
    val email = MutableLiveData<String?>(null)
    val zipCode = MutableLiveData<String?>(null)
    val timezone = MutableLiveData<String?>(null)
    val phone = MutableLiveData<String?>(null)
    val groups = MutableLiveData<List<String?>>(emptyList())

    /**
     * Fetches auth session via the auth service - If user is authenticated,
     * updates authStatus and userId
     * @see authStatus
     * @see userId
     * */
    suspend fun initialize() {
        try {
            val session = auth.fetchAuthSession()
            if (session.isSignedIn) {
                val user = auth.getCurrentUser()
                getGroups()
                getZipCode()
                getTimeZone()
                getPhone()
                authStatus.postValue(AuthStatus.SIGNED_IN)
                userId.postValue(user.userId)
                println(groups.value)
            } else {
                authStatus.postValue(AuthStatus.SIGNED_OUT)
            }
        } catch (error: AuthException) {
            authStatus.postValue(AuthStatus.SIGNED_OUT)
            Log.e(tag, "Failed to fetch auth session: $error") // NON-NLS
        }
    }

    suspend fun signIn(email: String, password: String): AuthException? {
        var error: AuthException? = null
        try {
            val options = AWSCognitoAuthSignInOptions.builder()
                .authFlowType(AuthFlowType.USER_PASSWORD_AUTH)
                .build()
            val signInResult = auth.signIn(email, password, options)
            if (signInResult.isSignedIn) {
                val user = auth.getCurrentUser()
                getGroups()
                getEmail()
                getZipCode()
                getTimeZone()
                getPhone()
                authStatus.postValue(AuthStatus.SIGNED_IN)
                userId.postValue(user.userId)
            }
        } catch (e: AuthException) {
            Log.e(tag, "Failed to sign in: $e") // NON-NLS
            error = e
        }
        return error
    }

    suspend fun socialSignIn(
        authProvider: AuthProvider,
        callingActivity: Activity,
    ): AuthException? {
        var error: AuthException? = null
        try {
            val signInResult = auth.signInWithSocialWebUI(authProvider, callingActivity)
            if (signInResult.isSignedIn) {
                val user = auth.getCurrentUser()
                authStatus.postValue(AuthStatus.SIGNED_IN)
                userId.postValue(user.userId)
            }
        } catch (e: AuthException) {
            Log.e(tag, "Failed to sign in: $e") // NON-NLS
            error = e
        }
        return error
    }

    suspend fun signUp(email: String, password: String): AuthException? {
        val options = AWSCognitoAuthSignUpOptions.builder()
            .userAttributes(
                mutableListOf(
                    AuthUserAttribute(AuthUserAttributeKey.email(), email),
                )
            )
            .clientMetadata(mapOf("bypassCaptcha" to "true"))
            .build()

        var error: AuthException? = null
        try {
            val signUpResult = auth.signUp(email, password, options)
            if (signUpResult.isSignUpComplete) {
                signIn(email, password)
            }
        } catch (e: AuthException) {
            Log.e(tag, "Failed to sign up: $e") // NON-NLS
            error = e
        }
        return error
    }

    private suspend fun getEmail() {
        try {
            val attributesResult = auth.fetchUserAttributes()
            val emailAttribute =
                attributesResult.firstOrNull { it.key == AuthUserAttributeKey.email() }
            email.postValue(emailAttribute?.value)
        } catch (e: Exception) {
            println("Error fetching attributes: ${e.message}")
        }
    }

    private suspend fun getZipCode() {
        try {
            val attributesResult = auth.fetchUserAttributes()

            val zipCodeAttribute =
                attributesResult.firstOrNull { it.key == AuthUserAttributeKey.locale() }
            zipCode.postValue(zipCodeAttribute?.value)
        } catch (e: Exception) {
            println("Error fetching attributes: ${e.message}")
        }
    }

    private suspend fun getTimeZone() {
        try {
            val attributesResult = auth.fetchUserAttributes()

            val timeZoneAttribute =
                attributesResult.firstOrNull { it.key == AuthUserAttributeKey.zoneInfo() }
            timezone.postValue(timeZoneAttribute?.value)
        } catch (e: Exception) {
            println("Error fetching attributes: ${e.message}")
        }
    }

    private suspend fun getPhone() {
        try {
            val attributesResult = auth.fetchUserAttributes()

            val phoneAttribute =
                attributesResult.firstOrNull { it.key == AuthUserAttributeKey.phoneNumber() }
            phone.postValue(phoneAttribute?.value)
        } catch (e: Exception) {
            println("Error fetching attributes: ${e.message}")
        }
    }

    private suspend fun getGroups() {
        try {
            val session = auth.fetchAuthSession() as AWSCognitoAuthSession
            session.accessToken?.let { token ->
                val payload = CognitoJWTParser.getPayload(token)
                val groups = payload.optJSONArray("cognito:groups")
                val userGroups = mutableListOf<String>()
                groups?.let { groupList ->
                    (0 until groupList.length()).map { i ->
                        userGroups.add(groupList.getString(i))
                    }
                }
                this.groups.postValue(userGroups)
            }
        } catch (e: Exception) {
            println("Error fetching user groups: ${e.message}")
        }
    }

    suspend fun sendVerificationCode(email: String): AuthException? {
        var error: AuthException? = null
        try {
            auth.resetPassword(email)
        } catch (e: AuthException) {
            Log.e(tag, "Password reset failed: $e") // NON-NLS
            error = e
        }
        return error
    }

    suspend fun confirmResetPassword(
        email: String,
        password: String,
        confirmationCode: String,
    ): AuthException? {
        var error: AuthException? = null
        try {
            auth.confirmResetPassword(
                email,
                password,
                confirmationCode
            )
        } catch (e: AuthException) {
            Log.e(tag, "Failed to confirm password reset: $e") // NON-NLS
            error = e
        }
        return error
    }

    suspend fun signOut() {
        auth.signOut()
        authStatus.postValue(AuthStatus.SIGNED_OUT)
        userId.postValue(null)
    }

    suspend fun updateTimezone(timezone: String): AuthUpdateAttributeResult {
        val timezoneAttribute = AuthUserAttribute(
            AuthUserAttributeKey.zoneInfo(),
            timezone
        )
        return Amplify.Auth.updateUserAttribute(timezoneAttribute)
    }

    suspend fun updatePhoneNumber(phoneNumber: String): AuthUpdateAttributeResult {
        val phoneAttribute = AuthUserAttribute(
            AuthUserAttributeKey.phoneNumber(),
            phoneNumber
        )
        return Amplify.Auth.updateUserAttribute(phoneAttribute)
    }

    suspend fun updateZipCode(zipcode: String): AuthUpdateAttributeResult {
        val zipCodeAttribute = AuthUserAttribute(
            AuthUserAttributeKey.locale(),
            zipcode
        )
        return Amplify.Auth.updateUserAttribute(zipCodeAttribute)
    }

}

enum class AuthStatus {
    SIGNED_IN,
    SIGNED_OUT,
    INITIALIZING
}
