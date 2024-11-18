package com.growthday.models

import android.app.Activity
import android.util.Log
import androidx.lifecycle.MutableLiveData
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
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
import com.amplifyframework.kotlin.core.Amplify
import com.growthday.domain.repository.RecentlyPlayedRepository
import com.growthday.domain.repository.RevenueCatRepository
import com.growthday.domain.repository.StatsigRepository
import com.growthday.domain.usecase.StopGrowthLoopSubscriptionsUseCase
import com.growthday.enums.ParameterStoreKey
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class AuthSessionModel @Inject constructor(
    private val recentlyPlayedRepository: RecentlyPlayedRepository,
    private val revenueCatRepository: RevenueCatRepository,
    private val statsigRepository: StatsigRepository,
    private val stopGrowthLoopSubscriptionsUseCase: StopGrowthLoopSubscriptionsUseCase,
) : ViewModel() {
    companion object {
        suspend fun getUser(): AuthUser {
            return Amplify.Auth.getCurrentUser()
        }
    }

    private val tag = "AuthSessionModel"

    val authStatus = MutableStateFlow(AuthStatus.INITIALIZING)
    val userId = MutableStateFlow<String?>(null)
    val email = MutableLiveData<String?>(null)
    val zipCode = MutableLiveData<String?>(null)
    val timezone = MutableLiveData<String?>(null)
    val phone = MutableLiveData<String?>(null)
    val groups = MutableLiveData<List<String?>>(emptyList())
    val isAuthenticating = MutableStateFlow(false)
    val error = MutableStateFlow<AuthException?>(null)

    /**
     * Fetches auth session via the auth service - If user is authenticated,
     * updates authStatus and userId
     * @see authStatus
     * @see userId
     * */
    init {
        viewModelScope.launch {
            try {
                val session = Amplify.Auth.fetchAuthSession()
                if (session.isSignedIn) {
                    val user = Amplify.Auth.getCurrentUser()
                    getGroups()
                    getZipCode()
                    getTimeZone()
                    getPhone()
                    getEmail()
                    authStatus.value = AuthStatus.SIGNED_IN
                    userId.value = user.userId
                } else {
                    authStatus.value = AuthStatus.SIGNED_OUT
                }
            } catch (error: AuthException) {
                authStatus.value = AuthStatus.SIGNED_OUT
                Log.e(tag, "Failed to fetch auth session: $error") // NON-NLS
            }
        }
    }

    fun identify() {
        viewModelScope.launch {
            val user = Amplify.Auth.getCurrentUser()
            statsigRepository.identify(user.userId, email.value)
            revenueCatRepository.signIn(user.userId)
        }
    }

    fun signIn(email: String, password: String) {
        clearErrors()
        if (isAuthenticating.value == false) isAuthenticating.value = true
        viewModelScope.launch {
            try {
                val options = AWSCognitoAuthSignInOptions.builder()
                    .authFlowType(AuthFlowType.USER_PASSWORD_AUTH)
                    .build()
                val signInResult = Amplify.Auth.signIn(email, password, options)
                if (signInResult.isSignedIn) {
                    val user = Amplify.Auth.getCurrentUser()
                    revenueCatRepository.signIn(user.userId)
                    authStatus.value = AuthStatus.SIGNED_IN
                    userId.value = user.userId
                    getGroups()
                    getEmail()
                    getZipCode()
                    getTimeZone()
                    getPhone()
                }
            } catch (e: AuthException) {
                Log.e(tag, "Failed to sign in: $e") // NON-NLS
                error.value = e
            }
            isAuthenticating.value = false
        }
    }

    suspend fun socialSignIn(
        authProvider: AuthProvider,
        callingActivity: Activity,
    ): AuthException? {
        var error: AuthException? = null
        try {
            val signInResult = Amplify.Auth.signInWithSocialWebUI(authProvider, callingActivity)
            if (signInResult.isSignedIn) {
                val user = Amplify.Auth.getCurrentUser()
                authStatus.value = AuthStatus.SIGNED_IN
                userId.value = user.userId
            }
        } catch (e: AuthException) {
            Log.e(tag, "Failed to sign in: $e") // NON-NLS
            error = e
        }
        return error
    }

    fun signUp(email: String, password: String) {
        isAuthenticating.value = true
        viewModelScope.launch {
            val options = AWSCognitoAuthSignUpOptions.builder()
                .userAttributes(
                    mutableListOf(
                        AuthUserAttribute(AuthUserAttributeKey.email(), email),
                    )
                )
                .clientMetadata(mapOf("bypassCaptcha" to "true"))
                .build()

            try {
                val signUpResult = Amplify.Auth.signUp(email, password, options)
                if (signUpResult.isSignUpComplete) {
                    signIn(email, password)
                }
            } catch (e: AuthException) {
                Log.e(tag, "Failed to sign up: $e") // NON-NLS
                isAuthenticating.value = false
                error.value = e
            }
        }
    }

    private suspend fun getEmail() {
        try {
            val attributesResult = Amplify.Auth.fetchUserAttributes()
            val emailAttribute =
                attributesResult.firstOrNull { it.key == AuthUserAttributeKey.email() }
            email.value = emailAttribute?.value
        } catch (e: Exception) {
            println("Error fetching attributes: ${e.message}")
        }
    }

    private suspend fun getZipCode() {
        try {
            val attributesResult = Amplify.Auth.fetchUserAttributes()

            val zipCodeAttribute =
                attributesResult.firstOrNull { it.key == AuthUserAttributeKey.locale() }
            zipCode.postValue(zipCodeAttribute?.value)
        } catch (e: Exception) {
            println("Error fetching attributes: ${e.message}")
        }
    }

    private suspend fun getTimeZone() {
        try {
            val attributesResult = Amplify.Auth.fetchUserAttributes()

            val timeZoneAttribute =
                attributesResult.firstOrNull { it.key == AuthUserAttributeKey.zoneInfo() }
            timezone.postValue(timeZoneAttribute?.value)
        } catch (e: Exception) {
            println("Error fetching attributes: ${e.message}")
        }
    }

    private suspend fun getPhone() {
        try {
            val attributesResult = Amplify.Auth.fetchUserAttributes()

            val phoneAttribute =
                attributesResult.firstOrNull { it.key == AuthUserAttributeKey.phoneNumber() }
            phone.postValue(phoneAttribute?.value)
        } catch (e: Exception) {
            println("Error fetching attributes: ${e.message}")
        }
    }

    private suspend fun getGroups() {
        try {
            val session = Amplify.Auth.fetchAuthSession() as AWSCognitoAuthSession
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
            Amplify.Auth.resetPassword(email)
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
            Amplify.Auth.confirmResetPassword(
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
        recentlyPlayedRepository.reset() // HACK: will be handled automatically after nav refactor
        stopGrowthLoopSubscriptionsUseCase.invoke()
        Amplify.Auth.signOut()
        authStatus.value = AuthStatus.SIGNED_OUT
        userId.value = null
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

    fun setWebSubscriptionManagemetnUrl(): String {
        return statsigRepository.store(ParameterStoreKey.WEB_SUBSCRIPTION_MANAGEMENT_URL)
    }

    fun clearErrors() {
        error.value = null
    }

}

enum class AuthStatus {
    SIGNED_IN,
    SIGNED_OUT,
    INITIALIZING
}
