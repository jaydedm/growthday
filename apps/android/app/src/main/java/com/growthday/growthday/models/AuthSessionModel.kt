package com.growthday.growthday.models

import android.util.Log
import androidx.lifecycle.LiveData
import androidx.lifecycle.MutableLiveData
import com.amplifyframework.auth.AuthException
import com.amplifyframework.auth.AuthUserAttribute
import com.amplifyframework.auth.AuthUserAttributeKey
import com.amplifyframework.auth.options.AuthSignUpOptions
import com.amplifyframework.kotlin.auth.KotlinAuthFacade
import com.amplifyframework.kotlin.core.Amplify

class AuthSessionModel(private val auth: KotlinAuthFacade = Amplify.Auth) {

    private val tag = "AuthSessionModel"

    private val _authStatus =
        MutableLiveData(AuthStatus.INITIALIZING) // Do we need the private version? Can't we just update it?
    val authStatus: LiveData<AuthStatus> = _authStatus

    private val _userId = MutableLiveData<String?>(null)
    val userId: LiveData<String?> = _userId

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
                _authStatus.postValue(AuthStatus.SIGNED_IN)
                _userId.postValue(user.userId)
            } else {
                _authStatus.postValue(AuthStatus.SIGNED_OUT)
            }
        } catch (e: AuthException) {
            _authStatus.postValue(AuthStatus.SIGNED_OUT)
            Log.e(tag, "Failed to fetch auth session: $e")
        }
    }

    suspend fun signIn(email: String, password: String) {
        try {
            val signInResult = auth.signIn(email, password)
            if (signInResult.isSignedIn) {
                val user = auth.getCurrentUser()
                _authStatus.postValue(AuthStatus.SIGNED_IN)
                _userId.postValue(user.userId)
            }
        } catch (e: AuthException) {
            Log.e(tag, "Failed to sign in: $e")
        }
    }

    suspend fun signUp(email: String, password: String) {
        val options = AuthSignUpOptions.builder().userAttributes(
            mutableListOf(
                AuthUserAttribute(AuthUserAttributeKey.email(), email),
            )
        ).build()

        try {
            val signUpResult = auth.signUp(email, password, options)
            if (signUpResult.isSignUpComplete) {
                signIn(email, password)
            }
        } catch (e: AuthException) {
            Log.e(tag, "Failed to sign up: $e")
        }
    }

    suspend fun signOut() {
        auth.signOut()
        _authStatus.postValue(AuthStatus.SIGNED_OUT)
        _userId.postValue(null)
    }
}

enum class AuthStatus {
    SIGNED_IN,
    SIGNED_OUT,
    INITIALIZING
}