package com.growthday.utils.initializers

import android.app.Application
import android.content.Context
import androidx.startup.Initializer
import com.growthday.utils.AmplifyConfig

class AmplifyInitializer : BaseInitializer() {
    override val tag: String = "AmplifyInitializer"
    override fun create(context: Context) {
        safeInit {
            val application = context.applicationContext as? Application
                ?: throw IllegalArgumentException("$tag requires Application context")
            AmplifyConfig.initialize(application)
        }
    }

    override fun additionalDependencies(): List<Class<out Initializer<*>>> = emptyList()
}
