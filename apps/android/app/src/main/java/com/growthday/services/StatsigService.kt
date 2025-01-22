package com.growthday.services

import android.app.Application
import com.growthday.BuildConfig
import com.growthday.enums.AppEnvironment
import com.growthday.enums.ParameterStoreKey
import com.statsig.androidsdk.Statsig
import com.statsig.androidsdk.StatsigOptions
import com.statsig.androidsdk.StatsigUser
import kotlinx.coroutines.CompletableDeferred

class StatsigService {
    companion object {
        private val isConfiguredDeferred = CompletableDeferred<Unit>()

        suspend fun configure(application: Application) {
            val sdkKey = BuildConfig.STATSIG_CLIENT_KEY
            val options = StatsigOptions()
            val appEnvironment = AppEnvironment.load(application.applicationContext)

            if (appEnvironment == AppEnvironment.DEV) {
                options.setEnvironmentParameter("tier", "dev")
            } else {
                options.setEnvironmentParameter("tier", "production")
            }

            try {
                Statsig.initialize(application, sdkKey, user = null, options)

                if (Statsig.isInitialized()) {
                    isConfiguredDeferred.complete(Unit)
                } else {
                    isConfiguredDeferred.completeExceptionally(Exception("Statsig initialization failed silently. Check network connection."))
                }
            } catch (e: Exception) {
                isConfiguredDeferred.completeExceptionally(e)
            }
        }

        suspend fun awaitConfiguration() {
            isConfiguredDeferred.await()
        }

        suspend fun identify(userId: String, email: String?) {
            val user = StatsigUser(userId)
            user.email = email ?: ""
            Statsig.updateUser(user)
        }

        fun getString(key: ParameterStoreKey): String {
            val store = Statsig.getParameterStore("app_config")
            return store.getString(paramName = key.value, "") ?: ""
        }

        fun getDouble(key: ParameterStoreKey): Double {
            val store = Statsig.getParameterStore("app_config")
            return store.getDouble(paramName = key.value, 0.0)
        }
    }
}


