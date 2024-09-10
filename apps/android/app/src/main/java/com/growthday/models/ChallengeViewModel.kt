package com.growthday.models

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.growthday.models.state.ChallengeUiState
import com.growthday.services.api.FetchStatus
import com.growthday.services.api.queries.getChallenge
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

class ChallengeViewModel : ViewModel() {

    private val _uiState = MutableStateFlow(ChallengeUiState(status = FetchStatus.LOADING_DATA))
    val uiState: StateFlow<ChallengeUiState> = _uiState

    fun loadChallenge(challengeId: String) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(status = FetchStatus.LOADING_DATA)

            getChallenge(challengeId)?.let {
                _uiState.value = _uiState.value.copy(
                    challenge = it,
                    status = FetchStatus.SUCCESS
                )
            } ?: run {
                _uiState.value = _uiState.value.copy(status = FetchStatus.ERROR)
            }
        }
    }
}
