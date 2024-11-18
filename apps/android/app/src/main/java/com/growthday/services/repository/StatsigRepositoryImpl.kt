package com.growthday.services.repository

import android.app.Application
import android.content.Context
import android.util.Log
import com.growthday.BuildConfig
import com.growthday.domain.repository.StatsigRepository
import com.growthday.enums.AppEnvironment
import com.growthday.enums.ParameterStoreKey
import com.statsig.androidsdk.Statsig
import com.statsig.androidsdk.StatsigOptions
import com.statsig.androidsdk.StatsigUser
import dagger.hilt.android.qualifiers.ApplicationContext
import javax.inject.Inject

class StatsigRepositoryImpl @Inject constructor(
    @ApplicationContext private val context: Context
) : StatsigRepository {
    override suspend fun configure() {
        val sdkKey = BuildConfig.STATSIG_CLIENT_KEY
        val options = StatsigOptions()
        val appEnvironment = AppEnvironment.load(context.applicationContext)

        if (appEnvironment == AppEnvironment.DEV) {
            options.setEnvironmentParameter("tier", "dev")
        } else {
            options.setEnvironmentParameter("tier", "production")
        }

        try {
            val application = context.applicationContext as Application
            Statsig.initialize(application, sdkKey, user = null, options)
        } catch (e: Exception) {
            Log.e("StatsigService", "Error initializing Statsig", e)
        }
    }

    override suspend fun identify(userId: String, email: String?) {
        val user = StatsigUser(userId)
        user.email = email ?: ""
        Statsig.updateUser(user)
    }

    override fun store(key: ParameterStoreKey): String {
        val store = Statsig.getParameterStore("app_config")
        return store.getString(paramName = key.value, "") ?: ""
    }
}
