package com.growthday

import android.app.Application
import com.google.firebase.Firebase
import com.google.firebase.FirebaseApp
import com.google.firebase.crashlytics.crashlytics
import com.growthday.services.BranchService
import com.growthday.utils.AmplifyConfig
import dagger.hilt.android.HiltAndroidApp
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

@HiltAndroidApp
class MainApplication : Application() {

    companion object {
        private lateinit var instance: MainApplication

        fun getInstance(): MainApplication {
            if (!::instance.isInitialized) {
                Firebase.crashlytics.recordException(Exception("Application failed to initialize"))
            }
            return instance
        }
    }

    override fun onCreate() {
        super.onCreate()
        instance = this

        Thread.setDefaultUncaughtExceptionHandler { _, throwable ->
            Firebase.crashlytics.recordException(throwable)
        }

        AmplifyConfig.initialize(this)
        BranchService.load(this)
        FirebaseApp.initializeApp(this)

        CoroutineScope(Dispatchers.Default).launch {
            InitializationManager.initialize(this@MainApplication)
        }
    }
}

