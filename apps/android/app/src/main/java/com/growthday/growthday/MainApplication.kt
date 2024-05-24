package com.growthday.growthday

import android.app.Application
import android.util.Log
import com.amplifyframework.AmplifyException
import com.amplifyframework.api.aws.AWSApiPlugin
import com.amplifyframework.auth.cognito.AWSCognitoAuthPlugin
import com.amplifyframework.kotlin.core.Amplify
import com.amplifyframework.core.configuration.AmplifyOutputs
import com.growthday.growthday.services.DataDogService
import com.growthday.growthday.services.StatsigService
import com.growthday.growthday.services.analytics.AnalyticsService
import kotlinx.coroutines.runBlocking

class MainApplication : Application() {

    override fun onCreate() {
        super.onCreate()
        initializeAmplify()
        runBlocking {
            StatsigService.configure(application = this@MainApplication)
            AnalyticsService.configure(application = this@MainApplication)
            DataDogService.configure(application = this@MainApplication)
        }
    }

    private fun initializeAmplify() {
        try {
            Amplify.addPlugin(AWSCognitoAuthPlugin())
            Amplify.addPlugin(AWSApiPlugin())
            Amplify.configure(AmplifyOutputs(R.raw.amplify_outputs), this)
        } catch (error: AmplifyException) {
            Log.e("MainApplication", "Could not initialize Amplify", error) // NON-NLS
        }
    }
}
