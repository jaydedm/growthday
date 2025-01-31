package com.growthday.models

import android.app.Activity
import android.content.Context
import android.util.Log
import androidx.lifecycle.MutableLiveData
import androidx.lifecycle.ViewModel
import androidx.lifecycle.map
import androidx.lifecycle.viewModelScope
import com.amplifyframework.api.aws.auth.CognitoJWTParser
import com.amplifyframework.auth.AuthException
import com.amplifyframework.auth.AuthProvider
import com.amplifyframework.auth.AuthUser
import com.amplifyframework.auth.AuthUserAttribute
import com.amplifyframework.auth.AuthUserAttributeKey
import com.amplifyframework.auth.cognito.AWSCognitoAuthSession
import com.amplifyframework.auth.cognito.exceptions.invalidstate.SignedInException
import com.amplifyframework.auth.cognito.options.AWSCognitoAuthSignInOptions
import com.amplifyframework.auth.cognito.options.AWSCognitoAuthSignUpOptions
import com.amplifyframework.auth.cognito.options.AuthFlowType
import com.amplifyframework.auth.result.AuthSignUpResult
import com.amplifyframework.auth.result.AuthUpdateAttributeResult
import com.amplifyframework.kotlin.core.Amplify
import com.growthday.R
import com.growthday.domain.repository.RecentlyPlayedRepository
import com.growthday.services.BrazeService
import com.growthday.services.DataDogService
import com.growthday.services.RevenueCatService
import com.growthday.services.StatsigService
import com.growthday.services.analytics.AnalyticsService
import com.growthday.services.api.requests.hasOnboarded
import dagger.hilt.android.lifecycle.HiltViewModel
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.TimeoutCancellationException
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.coroutines.withTimeout
import javax.inject.Inject
import kotlin.time.Duration.Companion.seconds
import com.growthday.services.api.requests.completeProfile as requestCompleteProfile

@HiltViewModel
class AuthSessionModel @Inject constructor(
    @ApplicationContext private val context: Context,
    private val recentlyPlayedRepository: RecentlyPlayedRepository,
) : ViewModel() {

    companion object {
        suspend fun getUser(): AuthUser {
            return Amplify.Auth.getCurrentUser()
        }
    }

    private val tag = "AuthSessionModel"

    val authStatus = MutableStateFlow(AuthStatus.INITIALIZING)
    val isAuthenticating = MutableStateFlow(false)
    val hasOnboarded = MutableStateFlow(false)
    val error = MutableStateFlow<AuthException?>(null)

    val userId = MutableStateFlow<String?>(null)
    val email = MutableLiveData<String?>(null)
    val zipCode = MutableLiveData<String?>(null)
    val timezone = MutableLiveData<String?>(null)
    val phone = MutableLiveData<String?>(null)
    val phoneRegionCode = MutableLiveData<String?>(null)
    val groups = MutableLiveData<List<String?>>(emptyList())
    val profileCompleted = MutableLiveData(false)
    val userUuid = MutableLiveData<String?>(null)
    val firstName = MutableLiveData<String?>(null)
    val lastName = MutableLiveData<String?>(null)
    private var authGenericError = "An error occurred. Please try again!"
    private var signInTimeoutError = "Sign-in is taking too long. Please try again!"
    private var signUpTimeoutError = "Sign-up is taking too long. Please try again!"

    val isUserModerator = groups.map { groupsList ->
        groupsList?.any { group ->
            group == "admin" || group == "content"
        } == true
    }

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
                    fetchHasOnboarded()
                    fetchUserUuid()
                    populateUserAttributes()
                    identify()
                    authStatus.value = AuthStatus.SIGNED_IN
                } else {
                    authStatus.value = AuthStatus.SIGNED_OUT
                }
            } catch (error: AuthException) {
                authStatus.value = AuthStatus.SIGNED_OUT
                Log.e(tag, "Failed to fetch auth session: $error") // NON-NLS
            }
        }

        translateErrors()
    }

    private fun translateErrors() {
        authGenericError = context.getString(R.string.auth_error_message)
        signInTimeoutError = context.getString(R.string.sign_in_error_message)
        signUpTimeoutError = context.getString(R.string.sign_up_error_message)
    }

    fun completeProfile(
        firstName: String,
        lastName: String,
        phoneNumber: String,
    ) {
        viewModelScope.launch {
            requestCompleteProfile(
                givenName = firstName,
                familyName = lastName,
                phoneNumber = phoneNumber
            )?.let {
                populateUserAttributes()
                RevenueCatService.setAttributes(
                    mapOf(
                        "${'$'}displayName" to "$firstName $lastName",
                        "${'$'}phoneNumber" to phoneNumber
                    )
                )
            } ?: run {
                authStatus.value = AuthStatus.SIGNED_OUT
            }
        }
    }

    private suspend fun AuthSessionModel.populateUserAttributes(): AuthUser {
        val user = Amplify.Auth.getCurrentUser()
        userId.value = user.userId
        fetchHasOnboarded()
        fetchUserGroups()
        fetchUserEmail()
        fetchUserZipCode()
        fetchUserTimeZone()
        fetchUserPhone()
        fetchUserFirstName()
        fetchUserLastName()
        fetchProfileCompleted()
        fetchUserUuid()
        return user
    }

    private suspend fun fetchUserFirstName() {
        try {
            val attributesResult = Amplify.Auth.fetchUserAttributes()

            val firstNameAttr =
                attributesResult.firstOrNull { it.key == AuthUserAttributeKey.givenName() }

            firstName.postValue(firstNameAttr?.value)
        } catch (e: Exception) {
            println("Error fetching attributes: ${e.message}")
        }
    }

    private suspend fun fetchUserLastName() {
        try {
            val attributesResult = Amplify.Auth.fetchUserAttributes()

            val lastNameAttr =
                attributesResult.firstOrNull { it.key == AuthUserAttributeKey.familyName() }

            lastName.postValue(lastNameAttr?.value)
        } catch (e: Exception) {
            println("Error fetching attributes: ${e.message}")
        }
    }

    private suspend fun fetchHasOnboarded() {
        hasOnboarded.update { hasOnboarded() }
    }

    suspend fun identify() {
        userUuid.value?.let {
            StatsigService.identify(it, email.value)
            RevenueCatService.signIn(
                userId = it,
                email = email.value,
                phoneNumber = phone.value,
                firstName = firstName.value,
                lastName = lastName.value
            )
            BrazeService.identifyUser(context, it)
            DataDogService.identify(it, email.value)
            AnalyticsService.identify(it, email.value, firstName.value, lastName.value, phone.value)
        }
    }

    private fun recordTimeoutException(e: TimeoutCancellationException) {
        DataDogService.logException(
            message = "AuthSessionModel - Timeout!",
            throwable = e,
            attributes = mapOf("userId" to email)
        )
    }

    fun signIn(
        email: String,
        password: String,
        migrationOptions: AWSCognitoAuthSignInOptions? = null,
        retryCount: Int = 0, // Prevent infinite recursion
    ) {
        clearErrors()

        fun recordDefaultSignInError(e: AuthException) {
            DataDogService.logException(
                message = "AuthSessionModel - Failed to sign in.",
                throwable = e,
                attributes = mapOf("userId" to email)
            )
        }

        fun recordMigratedUserSignInError(e: AuthException) {
            DataDogService.logException(
                message = "AuthSessionModel - Failed to authenticate migrated user.",
                throwable = e,
                attributes = mapOf("userId" to email)
            )
        }

        if (!isAuthenticating.value) {
            isAuthenticating.value = true
        }

        viewModelScope.launch {
            try {
                val options = migrationOptions ?: AWSCognitoAuthSignInOptions.builder()
                    .authFlowType(AuthFlowType.USER_PASSWORD_AUTH)
                    .build()

                withTimeout(20.seconds) {
                    val signInResult = Amplify.Auth.signIn(email, password, options)
                    if (signInResult.isSignedIn) {
                        populateUserAttributes()
                        identify()
                        authStatus.value = AuthStatus.SIGNED_IN
                    }
                }
            } catch (e: TimeoutCancellationException) {
                recordTimeoutException(e)
                error.value = AuthException(signInTimeoutError, signInTimeoutError, e)
            } catch (e: AuthException) {
                when (e) {
                    // Sign user out if already signed in (ie token expired, other mysterious scenarios?)
                    is SignedInException -> {
                        if (retryCount < 2) { // Just one retry. Prevent infinite recursion
                            resetSession()
                            signIn(email, password, retryCount = retryCount + 1)
                        } else {
                            recordDefaultSignInError(e)
                            error.value = AuthException(authGenericError, authGenericError, e)
                        }
                    }

                    else -> {
                        if (e.recoverySuggestion.contains("PASSWORD_MIGRATION_REQUIRED")) {
                            val options = AWSCognitoAuthSignInOptions.builder()
                                .authFlowType(AuthFlowType.USER_PASSWORD_AUTH)
                                .metadata(mapOf("password" to password))
                                .build()
                            signIn(email, password, options, retryCount)
                        } else if (e.recoverySuggestion.contains("401")) {
                            recordMigratedUserSignInError(e)
                            error.value = AuthException(authGenericError, authGenericError, e)
                        } else {
                            recordDefaultSignInError(e)
                            error.value = AuthException(authGenericError, authGenericError, e)
                        }
                    }
                }
            } finally {
                isAuthenticating.value = false
            }
        }
    }

    suspend fun socialSignIn(
        authProvider: AuthProvider,
        callingActivity: Activity,
    ): AuthException? {
        var error: AuthException? = null
        authStatus.value = AuthStatus.INITIALIZING
        try {
            withTimeout(20.seconds) {
                val signInResult = Amplify.Auth.signInWithSocialWebUI(authProvider, callingActivity)
                if (signInResult.isSignedIn) {
                    viewModelScope.launch {
                        populateUserAttributes()
                        identify()
                        authStatus.value = AuthStatus.SIGNED_IN
                    }.join()
                }
            }
        } catch (e: TimeoutCancellationException) {
            val message = "Sign-in is taking too long. Please try again!"
            authStatus.value = AuthStatus.SIGNED_OUT
            recordTimeoutException(e)
            error = AuthException(message, message, e)
        } catch (e: AuthException) {
            authStatus.value = AuthStatus.SIGNED_OUT
            error = AuthException(authGenericError, authGenericError, e)
        }
        return error
    }

    fun signUp(email: String, password: String) {
        isAuthenticating.value = true
        var signUpResult: AuthSignUpResult? = null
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
                withTimeout(20.seconds) {
                    signUpResult = Amplify.Auth.signUp(email, password, options)
                }
                if (signUpResult?.isSignUpComplete == true) {
                    signIn(email, password)
                }
            } catch (e: TimeoutCancellationException) {
                recordTimeoutException(e)
                error.value = AuthException(signUpTimeoutError, signUpTimeoutError, e)
            } catch (e: AuthException) {
                error.value = AuthException(authGenericError, authGenericError, e)
            } finally {
                isAuthenticating.value = false
            }
        }
    }

    private suspend fun fetchProfileCompleted() {
        try {
            val attributesResult = Amplify.Auth.fetchUserAttributes()
            val profileCompletedAttribute = attributesResult.firstOrNull {
                it.key == AuthUserAttributeKey.custom("custom:profile_completed")
            }
            profileCompleted.value = profileCompletedAttribute?.value == "true"
        } catch (e: Exception) {
            println("Error fetching attributes: ${e.message}")
        }
    }

    private suspend fun fetchUserUuid() {
        try {
            val userId = Amplify.Auth.getCurrentUser().userId
            val attributesResult = Amplify.Auth.fetchUserAttributes()
            val uuidString = attributesResult.firstOrNull {
                it.key == AuthUserAttributeKey.custom("custom:uuid")
            }
            userUuid.value = uuidString?.value ?: userId
        } catch (e: Exception) {
            println("Error fetching user's uuid: ${e.message}")
        }
    }

    private suspend fun fetchUserEmail() {
        try {
            val attributesResult = Amplify.Auth.fetchUserAttributes()
            val emailAttribute =
                attributesResult.firstOrNull { it.key == AuthUserAttributeKey.email() }
            email.value = emailAttribute?.value
        } catch (e: Exception) {
            println("Error fetching attributes: ${e.message}")
        }
    }

    private suspend fun fetchUserZipCode() {
        try {
            val attributesResult = Amplify.Auth.fetchUserAttributes()

            val zipCodeAttribute =
                attributesResult.firstOrNull { it.key == AuthUserAttributeKey.locale() }
            zipCode.postValue(zipCodeAttribute?.value)
        } catch (e: Exception) {
            println("Error fetching attributes: ${e.message}")
        }
    }

    private suspend fun fetchUserTimeZone() {
        try {
            val attributesResult = Amplify.Auth.fetchUserAttributes()

            val timeZoneAttribute =
                attributesResult.firstOrNull { it.key == AuthUserAttributeKey.zoneInfo() }
            timezone.postValue(timeZoneAttribute?.value)
        } catch (e: Exception) {
            println("Error fetching attributes: ${e.message}")
        }
    }

    private suspend fun fetchUserPhone() {
        try {
            val attributesResult = Amplify.Auth.fetchUserAttributes()

            val phoneAttribute =
                attributesResult.firstOrNull { it.key == AuthUserAttributeKey.phoneNumber() }
            phone.postValue(phoneAttribute?.value)
        } catch (e: Exception) {
            println("Error fetching attributes: ${e.message}")
        }
    }

    private suspend fun fetchUserGroups() {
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
            DataDogService.logException(
                message = "AuthSessionModel - Failed to send password reset verification code.",
                throwable = e
            )
            error = AuthException(
                authGenericError,
                authGenericError,
                e
            )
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

    fun signOut() {
        viewModelScope.launch {
            resetSession()
        }
    }

    private suspend fun resetSession() {
        recentlyPlayedRepository.reset() // HACK: will be handled automatically after nav refactor
        userId.value = null
        userUuid.value = null
        groups.value = emptyList()
        Amplify.Auth.signOut()
        RevenueCatService.signOut()
        authStatus.value = AuthStatus.SIGNED_OUT
        hasOnboarded.value = false
        profileCompleted.value = false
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

    fun clearErrors() {
        error.value = null
    }
}

enum class AuthStatus {
    SIGNED_IN,
    SIGNED_OUT,
    INITIALIZING
}
