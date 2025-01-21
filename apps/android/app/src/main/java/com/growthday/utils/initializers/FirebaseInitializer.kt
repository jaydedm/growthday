package com.growthday.utils.initializers

import android.app.Application
import android.content.Context
import android.util.Log
import androidx.startup.Initializer
import com.google.firebase.FirebaseApp

class FirebaseInitializer : Initializer<Unit> {
    override fun create(context: Context) {
        try {
            Log.d("FirebaseInitializer", "⏳Starting")
            val application = context.applicationContext as? Application
                ?: throw IllegalArgumentException("FirebaseInitializer requires Application context")

            FirebaseApp.initializeApp(application)
            Log.d("FirebaseInitializer", "✅ Initialization succeeded")
        } catch (e: Exception) {
            Log.e("FirebaseInitializer", "❌ Critical failure: Firebase initialization failed", e)
            throw e // Prevent dependent initializers from starting
        }
    }

    override fun dependencies(): List<Class<out Initializer<*>>> = listOf(
        WorkManagerInitializer::class.java
    )
}
