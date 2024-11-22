package com.growthday.extensions

import androidx.lifecycle.LiveData
import androidx.lifecycle.asFlow
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn

fun <T> LiveData<T>.asStateFlow(scope: CoroutineScope, initialValue: T): StateFlow<T> {
    return this.asFlow()
        .map { it ?: initialValue }
        .stateIn(scope, SharingStarted.Eagerly, initialValue)
}
