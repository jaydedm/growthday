package com.growthday.growthday.services.analytics

import android.app.Application
import android.util.Log
import com.growthday.growthday.BuildConfig
import com.growthday.growthday.MainApplication
import com.rudderstack.android.sdk.core.RudderClient
import com.rudderstack.android.sdk.core.RudderConfig
import com.rudderstack.android.sdk.core.RudderTraits
import com.statsig.androidsdk.*

object AnalyticsService {
    private lateinit var analytics: RudderClient

    fun configure(application: Application) {
        val config = Statsig.getConfig("elrond")
        val dataPlaneUrl = config.getString("rudderstackDataPlaneUrl", "")?: ""
        val writeKey = config.getString("rudderstackAndroidWriteKey", "")?: ""

        analytics = RudderClient.getInstance(
            application,
            writeKey,
            RudderConfig.Builder()
                .withDataPlaneUrl(dataPlaneUrl)
                .withTrackLifecycleEvents(true)
                .withNewLifecycleEvents(true)
                .build()
        )
    }

    fun track(event: Trackable) {
        analytics.track(event.eventName, event.properties)
    }

    fun screen(screenName: String) {
        analytics.identify(RudderTraits().put("Current Screen", screenName))
        analytics.screen(screenName)
    }

    fun identify(userId: String) {
        analytics.identify(userId)
    }

    fun reset(clearAnonymousId: Boolean = false) {
        analytics.reset(clearAnonymousId)
    }
}
