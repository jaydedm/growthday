package com.growthday.utils.initializers

import android.app.Application
import android.content.Context
import androidx.startup.Initializer
import com.growthday.services.StatsigService
import kotlinx.coroutines.runBlocking

class StatsigInitializer : BaseInitializer() {
    override val tag: String = "StatsigInitializer"
    override fun create(context: Context) {
        safeInit {
            runBlocking {
                StatsigService.configure(context as Application)
            }
        }
    }

    override fun additionalDependencies(): List<Class<out Initializer<*>>> = listOf(
        AmplifyInitializer::class.java
    )
}
