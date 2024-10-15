package com.growthday.models

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.datastore.generated.model.Meetup
import com.amplifyframework.datastore.generated.model.UserProfile
import com.growthday.domain.usecase.GetUserProfileUseCase
import com.growthday.models.state.CommunityState
import com.growthday.models.state.Tab
import com.growthday.models.state.TabState
import com.growthday.services.api.requests.searchMeetups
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
class CommunityViewModel @Inject constructor(
    private val getUserProfileUseCase: GetUserProfileUseCase,
) : ViewModel() {

    private val meetupsListState = MutableStateFlow(emptyList<Meetup>())
    private val tabState = MutableStateFlow(TabState())
    private val userResponse = MutableStateFlow<Response<UserProfile?>>(Response.Loading)

    val state: StateFlow<CommunityState> =
        combine(meetupsListState, tabState, userResponse) { list, tab, profile ->
            when (profile) {
                is Response.Success -> {
                    CommunityState.Data(
                        exploreMeetupList = list,
                        goingMeetupList = emptyList(),
                        hostingMeetupList = list.filter { profile.data?.owner == it.getOwner() },
                        tabState = tab
                    )
                }

                is Response.Error -> CommunityState.Initial.Error
                else -> CommunityState.Initial.Loading
            }

        }.stateIn(
            viewModelScope,
            SharingStarted.Lazily,
            CommunityState.Initial.Loading
        )

    fun initialize() {
        viewModelScope.launch {
            getUserProfileUseCase.invoke().collect { state ->
                meetupsListState.update { searchMeetups() }
                userResponse.value = state
            }
        }
    }

    fun onTabSelected(tab: Tab) {
        tabState.update { it.copy(selectedTab = tab) }
    }

    fun updateTopBarVisibility(isScrollingUp: Boolean) {
        tabState.update { it.copy(isTopBarVisible = isScrollingUp) }
    }
}


