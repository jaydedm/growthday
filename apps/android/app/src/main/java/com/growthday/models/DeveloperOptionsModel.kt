package com.growthday.models

import androidx.compose.runtime.compositionLocalOf
import androidx.lifecycle.ViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow

class DeveloperOptionsModel : ViewModel() {
    private val _checklistFutureDatesEnabled = MutableStateFlow(false)
    private val _challengeCompleteFutureDaysEnabled = MutableStateFlow(false)
    val checklistFutureDatesEnabled: StateFlow<Boolean> = _checklistFutureDatesEnabled
    val challengeCompleteFutureDaysEnabled: StateFlow<Boolean> = _challengeCompleteFutureDaysEnabled

    fun toggleChecklistFutureDates() {
        _checklistFutureDatesEnabled.value = !_checklistFutureDatesEnabled.value
    }

    fun toggleChallengeCompleteFutureDays() {
        _challengeCompleteFutureDaysEnabled.value = !_challengeCompleteFutureDaysEnabled.value
    }
}

val LocalDeveloperOptionsProvider =
    compositionLocalOf<DeveloperOptionsModel> { error("No DeveloperOptionsModel provided") }

data class DevToolCategory(
    val title: String,
    val options: List<DevToolOption>
)

data class DevToolOption(
    val title: String,
    val isEnabled: StateFlow<Boolean>,
    val onToggle: () -> Unit
)
