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
import com.datadog.android.sessionreplay.ImagePrivacy
import com.datadog.android.sessionreplay.SessionReplay
import com.datadog.android.sessionreplay.SessionReplayConfiguration
import com.datadog.android.sessionreplay.TextAndInputPrivacy
import com.datadog.android.sessionreplay.TouchPrivacy
import com.datadog.android.sessionreplay.compose.ComposeExtensionSupport
import com.datadog.android.sessionreplay.material.MaterialExtensionSupport
import com.growthday.MainActivity
import com.growthday.enums.AppEnvironment
import com.growthday.enums.ParameterStoreKey
import org.jetbrains.annotations.NonNls

@NonNls
object DataDogService {
    private var logger: Logger? = null

    fun configure(application: Application) {
        val clientToken = StatsigService.getString(ParameterStoreKey.DATADOG_CLIENT_TOKEN)
        val environment = AppEnvironment.load(application.applicationContext)
        val dataDogConfiguration = Configuration.Builder(
            clientToken = clientToken,
            env = environment.rawValue,
        ).build()

        Datadog.initialize(application, dataDogConfiguration, TrackingConsent.GRANTED)
        Datadog.setVerbosity(Log.ERROR)
        NdkCrashReports.enable()
        configureRum()
        configureReplays()
        configureLogger()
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

    private fun configureRum() {
        val appId = StatsigService.getString(ParameterStoreKey.DATADOG_APPLICATION_ID)
        val sampleRate =
            (StatsigService.getDouble(ParameterStoreKey.RUM_SESSION_SAMPLE_RATE)).toFloat()

        val rumConfiguration = RumConfiguration.Builder(appId)
            .trackUserInteractions()
            .setSessionSampleRate(sampleRate)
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
        Rum.enable(rumConfiguration)
    }

    private fun configureReplays() {
        val sampleRate =
            (StatsigService.getDouble(ParameterStoreKey.RUM_SESSION_SAMPLE_RATE)).toFloat()

        val sessionReplayConfig = SessionReplayConfiguration.Builder(sampleRate)
            .addExtensionSupport(MaterialExtensionSupport())
            .setTextAndInputPrivacy(TextAndInputPrivacy.MASK_SENSITIVE_INPUTS)
            .setImagePrivacy(ImagePrivacy.MASK_LARGE_ONLY)
            .setTouchPrivacy(TouchPrivacy.SHOW)
            .addExtensionSupport(ComposeExtensionSupport())
            .build()
        SessionReplay.enable(sessionReplayConfig)
    }

    private fun configureLogger() {
        val sampleRate =
            (StatsigService.getDouble(ParameterStoreKey.DATADOG_LOG_SAMPLE_RATE)).toFloat()
        val logsConfiguration = LogsConfiguration.Builder().build()
        Logs.enable(logsConfiguration)
        logger = Logger.Builder()
            .setNetworkInfoEnabled(true)
            .setService("com.growthday")
            .setLogcatLogsEnabled(true)
            .setBundleWithRumEnabled(true)
            .setRemoteSampleRate(sampleRate)
            .build()
    }
}
