package com.growthday.utils.initializers

import android.app.Application
import android.content.Context
import androidx.startup.Initializer
import com.growthday.services.BranchService

class BranchInitializer : BaseInitializer() {
    override val tag: String = "BranchInitializer"
    override fun create(context: Context) {
        safeInit {
            val application = context.applicationContext as? Application
                ?: throw IllegalArgumentException("$tag requires Application context")

            BranchService.load(application)
        }
    }

    override fun additionalDependencies(): List<Class<out Initializer<*>>> = emptyList()
}
