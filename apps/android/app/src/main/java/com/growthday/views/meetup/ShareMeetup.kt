package com.growthday.views.meetup

import android.content.Context
import com.growthday.services.analytics.AnalyticsService
import com.growthday.services.analytics.Click
import com.growthday.services.analytics.ElementType
import com.growthday.utils.Identifiers
import com.growthday.utils.ShareUrls
import com.growthday.views.ShareContent

fun shareMeetup(context: Context, shareUrl: String?, title: String?) {
    ShareContent(
        context = context,
        shareUrl = shareUrl ?: ShareUrls.MEETUP,
        shareTitle = title ?: Identifiers.Screens.Meetup.title,
        shareImage = null
    )

    AnalyticsService.track(
        Click(
            name = "Meetup Share",
            type = ElementType.BUTTON,
            elementId = Identifiers.Screens.Meetup.shareButton
        )
    )
}
