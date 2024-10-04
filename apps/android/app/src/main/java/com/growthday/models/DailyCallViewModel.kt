package com.growthday.models

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.datastore.generated.model.UserProfile
import com.growthday.domain.usecase.GetUserProfileUseCase
import com.growthday.models.state.DailyCallState
import com.growthday.services.api.requests.getMeetup
import com.growthday.services.api.response.Response
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class DailyCallViewModel @Inject constructor(
    private val getUserProfileUseCase: GetUserProfileUseCase,
) : ViewModel() {

    private val meetupDetailsState = MutableStateFlow<Meetup?>(null)
    private val userState = MutableStateFlow<Response<UserProfile?>>(Response.Loading)

    val state: StateFlow<DailyCallState> =
        combine(
            meetupDetailsState,
            userState
        ) { meetupEvent, userEvent ->
            when (userEvent) {
                is Response.Success -> DailyCallState.Data(
                    meetup = meetupEvent,
                    displayName = userEvent.data?.displayName.orEmpty()
                )

                Response.Loading -> DailyCallState.Initial.Loading
                is Response.Error -> DailyCallState.Initial.Error
            }
        }.stateIn(
            viewModelScope,
            SharingStarted.Lazily,
            DailyCallState.Initial.Loading
        )

    fun initialize(slugId: String) {
        viewModelScope.launch {
            getUserProfileUseCase.invoke().collect { userResponse ->
                getMeetup(slugId)?.let { entityResponse ->
                    userState.update { userResponse }
                    meetupDetailsState.update { entityResponse }
                }
            }
        }
    }
}
