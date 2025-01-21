package com.growthday.utils.initializers

import android.app.Application
import android.content.Context
import androidx.startup.Initializer
import com.growthday.services.DataDogService

class DataDogInitializer : BaseInitializer() {
    override val tag: String = "DataDogInitializer"
    override fun create(context: Context) {
        safeInit {
            val application = context.applicationContext as? Application
                ?: throw IllegalArgumentException("$tag requires Application context")
            DataDogService.configure(application)
        }
    }

    override fun additionalDependencies(): List<Class<out Initializer<*>>> = listOf(
        StatsigInitializer::class.java
    )
}
