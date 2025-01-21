package com.growthday.utils.initializers

import android.content.Context
import androidx.startup.Initializer
import com.growthday.enums.ParameterStoreKey
import com.growthday.services.RevenueCatService
import com.growthday.services.StatsigService
import kotlinx.coroutines.runBlocking

class RevenueCatInitializer : BaseInitializer() {
    override val tag: String = "RevenueCatInitializer"
    override fun create(context: Context) {
        safeInit {
            runBlocking {
                RevenueCatService.configure(
                    context = context,
                    apiKey = StatsigService.getString(ParameterStoreKey.REVENUECAT_API_KEY)
                )
            }
        }
    }

    override fun additionalDependencies(): List<Class<out Initializer<*>>> = listOf(
        StatsigInitializer::class.java
    )
}
