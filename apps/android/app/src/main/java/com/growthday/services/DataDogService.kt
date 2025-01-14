package com.growthday.services

import android.app.Activity
import android.app.Application
import android.util.Log
import com.datadog.android.Datadog
import com.datadog.android.core.configuration.Configuration
import com.datadog.android.log.Logger
import com.datadog.android.log.Logs
import com.datadog.android.log.LogsConfiguration
import com.datadog.android.ndk.NdkCrashReports
import com.datadog.android.privacy.TrackingConsent
import com.datadog.android.rum.Rum
import com.datadog.android.rum.RumConfiguration
import com.datadog.android.rum.tracking.ActivityViewTrackingStrategy
import com.datadog.android.rum.tracking.ComponentPredicate
import com.growthday.MainActivity
import com.growthday.enums.AppEnvironment
import com.growthday.enums.ParameterStoreKey
import org.jetbrains.annotations.NonNls

@NonNls
object DataDogService {
    private var logger: Logger? = null

    fun configure(application: Application) {
        val clientToken = StatsigService.getString(ParameterStoreKey.DATADOG_CLIENT_TOKEN)
        val test = StatsigService.getDouble(ParameterStoreKey.DATADOG_LOG_SAMPLE_RATE)
        val sampleRate =
            (StatsigService.getDouble(ParameterStoreKey.DATADOG_LOG_SAMPLE_RATE) / 100).toFloat()
        val appId = StatsigService.getString(ParameterStoreKey.DATADOG_APPLICATION_ID)
        val environment = AppEnvironment.load(application.applicationContext)
        val logsConfiguration = LogsConfiguration.Builder().build()

        val dataDogConfiguration = Configuration.Builder(
            clientToken = clientToken,
            env = environment.rawValue,
        ).build()

        val rumConfiguration = RumConfiguration.Builder(appId)
            .trackUserInteractions()
            .useViewTrackingStrategy(
                ActivityViewTrackingStrategy(
                    trackExtras = true,
                    componentPredicate = object : ComponentPredicate<Activity> {
                        override fun accept(component: Activity): Boolean {
                            return component !is MainActivity
                        }

                        override fun getViewName(component: Activity): String? = null
                    })
            )
            .build()

        Datadog.initialize(application, dataDogConfiguration, TrackingConsent.GRANTED)
        Datadog.setVerbosity(Log.ERROR)

        NdkCrashReports.enable()
        Rum.enable(rumConfiguration)
        Logs.enable(logsConfiguration)

        prepareLogger(sampleRate)
    }

    fun logException(
        message: String,
        throwable: Throwable? = null,
        attributes: Map<String, Any?> = emptyMap()
    ) {
        logger?.e(
            message = message,
            throwable = throwable,
            attributes = attributes
        )
    }

    fun identify(userId: String, email: String?) {
        Datadog.setUserInfo(id = userId, email = email)
    }

    private fun prepareLogger(sampleRate: Float) {
        logger = Logger.Builder()
            .setNetworkInfoEnabled(true)
            .setService("com.growthday")
            .setLogcatLogsEnabled(true)
            .setBundleWithRumEnabled(true)
            .setRemoteSampleRate(sampleRate)
            .build()
    }
}
