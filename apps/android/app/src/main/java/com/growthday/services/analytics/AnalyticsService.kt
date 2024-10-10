package com.growthday.services.analytics

import android.app.Application
import com.growthday.services.ParameterStoreKey
import com.growthday.services.StatsigService
import com.rudderstack.android.sdk.core.RudderClient
import com.rudderstack.android.sdk.core.RudderConfig
import com.rudderstack.android.sdk.core.RudderTraits
import com.statsig.androidsdk.Statsig
import org.jetbrains.annotations.NonNls

// TODO: Events should not be triggered on lifecycle change (ie, screen rotation)
object AnalyticsService {
    private var analytics: RudderClient? = null

    fun configure(application: Application) {
        val dataPlaneUrl = StatsigService.store(ParameterStoreKey.RUDDERSTACK_URL)
        val writeKey = StatsigService.store(ParameterStoreKey.RUDDERSTACK_KEY)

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
        analytics?.track(event.eventName, event.properties)
    }

    fun screen(screenName: String) {
        analytics?.identify(RudderTraits().put("Current Screen", screenName))
        analytics?.screen(screenName)
    }

    fun identify(userId: String) {
        analytics?.identify(userId)
    }

    fun reset(clearAnonymousId: Boolean = false) {
        analytics?.reset(clearAnonymousId)
    }
}
