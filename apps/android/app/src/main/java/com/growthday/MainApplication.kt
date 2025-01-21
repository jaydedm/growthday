package com.growthday

import android.app.Application
import androidx.startup.AppInitializer
import com.growthday.utils.initializers.AmplifyInitializer
import dagger.hilt.android.HiltAndroidApp

@HiltAndroidApp
class MainApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        AppInitializer.getInstance(this)
            .initializeComponent(AmplifyInitializer::class.java)
    }
}
