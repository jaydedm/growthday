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

val Context.journalDataStore: DataStore<Preferences> by preferencesDataStore(name = "journal_preferences")
fun createJournalKey(journalId: String): Preferences.Key<String> {
    return stringPreferencesKey("journal-$journalId")
}

object JournalPreferencesKeys {
    val JOURNAL_TYPE = stringPreferencesKey("journal_type")
    val RESPONSES = stringPreferencesKey("responses")
    val QUESTIONS = stringPreferencesKey("questions")
    val IMAGE_INPUTS = stringPreferencesKey("images")
}


private val gson = Gson()

fun <T> readFromJournalDataStore(
    context: Context,
    key: Preferences.Key<String>,
    type: Class<T>
): T? {
    val jsonString = runBlocking {
        context.journalDataStore.data.map { preferences ->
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

fun saveToJournalDataStore(context: Context, key: Preferences.Key<String>, value: Any) {
    val jsonString = gson.toJson(value)
    runBlocking {
        context.journalDataStore.edit { preferences ->
            preferences[key] = jsonString
        }
    }
}
