package com.growthday.growthday.services.analytics

import com.growthday.growthday.MainApplication
import com.rudderstack.android.sdk.core.RudderClient
import com.rudderstack.android.sdk.core.RudderTraits

object AnalyticsService {
    private var analytics: RudderClient = MainApplication.analytics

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
