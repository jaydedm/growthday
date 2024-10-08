package com.growthday.models.state

sealed interface EndCallState {
    sealed interface Initial : EndCallState {
        data object Idle : Initial
        data object Loading : Initial
        data object Error : Initial
    }

    data object Success : EndCallState
}
