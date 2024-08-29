package com.growthday.models.state

sealed interface YouStackState {
    sealed interface Initial : YouStackState {
        data object Loading : Initial
        data object Error : Initial
    }

    data class Data(
        val username: String?,
        val avatar: String?,
    ) : YouStackState
}
