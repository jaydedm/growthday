package com.growthday.growthday

import android.app.Application
import android.util.Log
import com.amplifyframework.AmplifyException
import com.amplifyframework.api.aws.AWSApiPlugin
import com.amplifyframework.auth.cognito.AWSCognitoAuthPlugin
import com.amplifyframework.kotlin.core.Amplify

class MainApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        initializeAmplify()
    }

    private val tag = "MainApplication"

    private fun initializeAmplify() {
        try {
            Amplify.addPlugin(AWSCognitoAuthPlugin())
            Amplify.addPlugin(AWSApiPlugin())
            Amplify.configure(this)
        } catch (error: AmplifyException) {
            Log.e(tag, "Could not initialize Amplify", error) // NON-NLS
        }
    }
}
