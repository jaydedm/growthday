package com.growthday.models.state

sealed interface MeetupActionState {
    data object Idle : MeetupActionState
    data object Loading : MeetupActionState
    data object Error : MeetupActionState
    data object NavigateToVideoPreview : MeetupActionState
    data class NavigateToDailyScreen(val token: String, val url: String?) : MeetupActionState
}
