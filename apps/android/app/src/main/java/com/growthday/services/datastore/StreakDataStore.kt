package com.growthday.services.datastore

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import com.amplifyframework.kotlin.core.Amplify
import com.google.gson.Gson
import com.google.gson.JsonSyntaxException
import kotlinx.coroutines.flow.firstOrNull
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.runBlocking

val Context.streakDataStore: DataStore<Preferences> by preferencesDataStore(name = "streaks")

private val gson = Gson()

enum class StreakPreferencesData() {
    STREAK_COUNT;

    fun createKey(userId: String): Preferences.Key<String> {
        return stringPreferencesKey("$userId-$name")
    }
}

fun <T> Context.readFromStreakDataStore(data: StreakPreferencesData, type: Class<T>): T? {
    val jsonString = runBlocking {
        streakDataStore.data.map { preferences ->
            val userId = Amplify.Auth.getCurrentUser().userId
            preferences[data.createKey(userId)]
        }.firstOrNull()
    }
    return jsonString?.let {
        try {
            gson.fromJson(it, type)
        } catch (e: JsonSyntaxException) {
            null
        }
    }
}

fun Context.saveToStreakDataStore(data: StreakPreferencesData, value: Any) {
    val jsonString = gson.toJson(value)
    runBlocking {
        val userId = Amplify.Auth.getCurrentUser().userId
        streakDataStore.edit { preferences ->
            preferences[data.createKey(userId)] = jsonString
        }
    }
}
