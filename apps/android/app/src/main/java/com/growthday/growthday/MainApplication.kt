package com.growthday.growthday

import android.app.Application
import android.util.Log
import com.amplifyframework.AmplifyException
import com.amplifyframework.api.aws.AWSApiPlugin
import com.amplifyframework.auth.cognito.AWSCognitoAuthPlugin
import com.amplifyframework.kotlin.core.Amplify
import com.rudderstack.android.sdk.core.RudderClient
import com.rudderstack.android.sdk.core.RudderConfig

class MainApplication : Application() {
    companion object {
        lateinit var analytics: RudderClient
        const val TAG = "MainApplication"
    }

    override fun onCreate() {
        super.onCreate()
        initializeAmplify()
        initializeAnalytics()
    }

    private fun initializeAmplify() {
        try {
            Amplify.addPlugin(AWSCognitoAuthPlugin())
            Amplify.addPlugin(AWSApiPlugin())
            Amplify.configure(this)
        } catch (error: AmplifyException) {
            Log.e(TAG, "Could not initialize Amplify", error) // NON-NLS
        }
    }

    // TODO: Write key and data plane URL to be fetched from Statsig
    // TODO: Send errors to Datadog if rudderstack fails to initialize
    private fun initializeAnalytics() {
        try {
            analytics = RudderClient.getInstance(
                this,
                BuildConfig.ANALYTICS_WRITE_KEY,
                RudderConfig.Builder()
                    .withDataPlaneUrl(BuildConfig.ANALYTICS_DATA_PLANE)
                    .withTrackLifecycleEvents(true)
                    .withNewLifecycleEvents(true)
                    .build()
            )
        } catch (e: Exception) {
            Log.e(TAG, "Error initializing analytics")
        }
    }
}
