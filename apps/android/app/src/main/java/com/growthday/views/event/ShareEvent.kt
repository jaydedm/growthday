package com.growthday.views.event

import android.content.Context
import com.growthday.services.analytics.AnalyticsService
import com.growthday.services.analytics.Click
import com.growthday.services.analytics.ElementType
import com.growthday.utils.Identifiers
import com.growthday.utils.ShareUrls
import com.growthday.views.ShareContent

fun shareEvent(context: Context, shareUrl: String?, title: String?) {
    ShareContent(
        context = context,
        shareUrl = shareUrl ?: ShareUrls.EVENTS,
        shareTitle = title ?: Identifiers.Screens.Event.title,
        shareImage = null
    )

    AnalyticsService.track(
        Click(
            name = "Event Share",
            type = ElementType.BUTTON,
            elementId = Identifiers.Screens.Event.shareButton
        )
    )
}
