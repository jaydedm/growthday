package com.growthday.models

import androidx.compose.runtime.State
import androidx.compose.runtime.mutableStateOf
import androidx.lifecycle.ViewModel

class DailyFirePlayerModel : ViewModel() {
    private val _hasAutoplayStarted = mutableStateOf(false)
    val hasAutoplayStarted: State<Boolean> = _hasAutoplayStarted

    fun setHasAutoplayStarted() {
        _hasAutoplayStarted.value = true
    }
}
