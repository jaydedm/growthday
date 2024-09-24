package com.growthday.models.state

sealed interface JoinOrStartMeetupState {
    sealed interface Initial : JoinOrStartMeetupState {
        data object Idle : Initial
        data object Loading : Initial
        data object Error : Initial
    }

    data class Data(
        val token: String,
        val url: String? = null,
    ) : JoinOrStartMeetupState
}
