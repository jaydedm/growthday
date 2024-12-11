package com.growthday.models

import androidx.compose.runtime.Composable
import androidx.lifecycle.ViewModel
import com.growthday.models.state.DialogState
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow

class DialogViewModel : ViewModel() {
    private val _dialogState = MutableStateFlow<DialogState>(DialogState.Dismissed)
    val dialogState: StateFlow<DialogState> = _dialogState

    fun showDialog(content: @Composable () -> Unit) {
        _dialogState.value = DialogState.Content(content)
    }

    fun dismissDialog() {
        _dialogState.value = DialogState.Dismissed
    }
}
