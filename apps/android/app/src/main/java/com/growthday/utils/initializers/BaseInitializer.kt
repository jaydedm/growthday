package com.growthday.utils.initializers

import android.util.Log
import androidx.startup.Initializer
import com.google.firebase.Firebase
import com.google.firebase.crashlytics.crashlytics

abstract class BaseInitializer : Initializer<Unit> {
    protected abstract val tag: String
    protected fun safeInit(init: () -> Unit) {
        try {
            Log.d(tag, "⏳ Starting")
            init()
            Log.d(tag, "✅ initialization succeeded")
        } catch (e: Exception) {
            Log.e(tag, "❌ initialization failed", e)
            Firebase.crashlytics.log("Initialization failed for: $tag")
            Firebase.crashlytics.log("Details: ${e.message}")
            Firebase.crashlytics.recordException(e)
            throw e
        }
    }

    // Firebase init first so we can record failures in subsequent initializers
    final override fun dependencies(): List<Class<out Initializer<*>>> =
        listOf(FirebaseInitializer::class.java) + additionalDependencies()

    protected open fun additionalDependencies(): List<Class<out Initializer<*>>> = emptyList()
}
