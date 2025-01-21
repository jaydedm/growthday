package com.growthday.utils.initializers

import android.app.Application
import android.content.Context
import androidx.startup.Initializer
import com.growthday.services.analytics.AnalyticsService

class AnalyticsInitializer : BaseInitializer() {
    override val tag: String = "AnalyticsInitializer"
    override fun create(context: Context) {
        safeInit {
            val application = context.applicationContext as? Application
                ?: throw IllegalArgumentException("$tag requires Application context")
            AnalyticsService.configure(application)
        }
    }

    override fun additionalDependencies(): List<Class<out Initializer<*>>> = listOf(
        StatsigInitializer::class.java
    )
}
