package com.growthday.enums

import android.content.Context
import com.growthday.BuildConfig

enum class AppEnvironment(val rawValue: String) {
    DEV("dev"),
    PROD("prod");

    val displayName: String
        get() = when (this) {
            DEV -> "Development"
            PROD -> "Production"
        }

    companion object {
        val defaultEnvironment = if (BuildConfig.DEBUG) DEV else PROD
        fun fromRawValue(value: String): AppEnvironment {
            return values().find { it.rawValue == value } ?: DEV
        }

        fun load(context: Context): AppEnvironment {
            val preferences = context.getSharedPreferences("user_settings", Context.MODE_PRIVATE)
            val env = preferences.getString("appEnvironment", defaultEnvironment.rawValue)

            return if (env == DEV.rawValue) {
                DEV
            } else {
                PROD
            }
        }

        fun save(context: Context, appEnvironment: AppEnvironment) {
            val preferences = context.getSharedPreferences("user_settings", Context.MODE_PRIVATE)
            val editor = preferences.edit()

            editor
                .putString("appEnvironment", appEnvironment.rawValue)
                .apply()
        }
    }
}
