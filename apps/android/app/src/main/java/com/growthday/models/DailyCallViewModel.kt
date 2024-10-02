package com.growthday.models

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.growthday.models.state.MeetupCallState
import com.growthday.services.api.FetchStatus
import com.growthday.services.api.requests.getMeetup
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

class DailyCallViewModel : ViewModel() {

    private val _uiState = MutableStateFlow(MeetupCallState(status = FetchStatus.LOADING_DATA))
    val uiState: StateFlow<MeetupCallState> = _uiState

    fun loadEntity(slugId: String) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(status = FetchStatus.LOADING_DATA)

            getMeetup(slugId)?.let {
                _uiState.value = _uiState.value.copy(
                    meetup = it,
                    status = FetchStatus.SUCCESS,
                )
            } ?: run {
                _uiState.value = _uiState.value.copy(status = FetchStatus.ERROR)
            }
        }
    }
}
