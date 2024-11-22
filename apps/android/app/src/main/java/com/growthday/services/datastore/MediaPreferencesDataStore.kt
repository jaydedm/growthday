package com.growthday.services.datastore

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import com.google.gson.Gson
import com.google.gson.JsonSyntaxException
import kotlinx.coroutines.flow.firstOrNull
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.runBlocking

val Context.mediaPreferencesDataStore: DataStore<Preferences> by preferencesDataStore(name = "media_preferences")

private val gson = Gson()

enum class MediaPreferencesData {
    BRICKED;

    fun createKey(mediaId: String): Preferences.Key<String> {
        return stringPreferencesKey("$name-$mediaId")
    }
}

fun <T> Context.readFromMediaPreferencesDataStore(
    key: Preferences.Key<String>,
    type: Class<T>
): T? {
    val jsonString = runBlocking {
        mediaPreferencesDataStore.data.map { preferences ->
            preferences[key]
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

fun Context.saveToMediaPreferencesDataStore(key: Preferences.Key<String>, value: Any) {
    val jsonString = gson.toJson(value)
    runBlocking {
        mediaPreferencesDataStore.edit { preferences ->
            preferences[key] = jsonString
        }
    }
}
