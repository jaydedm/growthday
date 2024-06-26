package com.growthday.growthday.extensions

import androidx.lifecycle.LiveData
import androidx.lifecycle.asFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.CoroutineScope

fun <T> LiveData<T>.asStateFlow(scope: CoroutineScope, initialValue: T): StateFlow<T> {
    return this.asFlow()
        .map { it ?: initialValue }
        .stateIn(scope, kotlinx.coroutines.flow.SharingStarted.Eagerly, initialValue)
}
