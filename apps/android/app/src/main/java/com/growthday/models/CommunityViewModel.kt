package com.growthday.models

import androidx.lifecycle.ViewModel
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.update
import javax.inject.Inject

@HiltViewModel
class CommunityViewModel @Inject constructor() : ViewModel() {

    private val _uiState = MutableStateFlow(CommunityUiState())
    val uiState: StateFlow<CommunityUiState> = _uiState

    val exploreList = listOf(
        MeetupItemModel("GrowthDay Product Deep Dive", "Fri, Oct 1 • 4:00 pm", 18),
        MeetupItemModel("GrowthDay Product Deep Dive", "Fri, Oct 1 • 4:00 pm", 18),
        MeetupItemModel("GrowthDay Product Deep Dive", "Fri, Oct 1 • 4:00 pm", 18),
        MeetupItemModel("GrowthDay Product Deep Dive", "Fri, Oct 1 • 4:00 pm", 18),
        MeetupItemModel("GrowthDay Product Deep Dive", "Fri, Oct 1 • 4:00 pm", 18),
        MeetupItemModel("GrowthDay Product Deep Dive", "Fri, Oct 1 • 4:00 pm", 18),
        MeetupItemModel("GrowthDay Product Deep Dive", "Fri, Oct 1 • 4:00 pm", 18),
        MeetupItemModel("GrowthDay Product Deep Dive", "Fri, Oct 1 • 4:00 pm", 18),
        MeetupItemModel("GrowthDay Product Deep Dive", "Fri, Oct 1 • 4:00 pm", 18),
        MeetupItemModel("GrowthDay Product Deep Dive", "Fri, Oct 1 • 4:00 pm", 18),
        MeetupItemModel("GrowthDay Product Deep Dive", "Fri, Oct 1 • 4:00 pm", 18),
        MeetupItemModel("GrowthDay Product Deep Dive", "Fri, Oct 1 • 4:00 pm", 18),
        MeetupItemModel("GrowthDay Product Deep Dive", "Fri, Oct 1 • 4:00 pm", 18),
        MeetupItemModel("GrowthDay Product Deep Dive", "Fri, Oct 1 • 4:00 pm", 18),
    )
    val goingList = emptyList<MeetupItemModel>()
    val hostingList = emptyList<MeetupItemModel>()

    fun onTabSelected(tab: Tab) {
        _uiState.update { it.copy(selectedTab = tab) }
    }

    fun updateTopBarVisibility(isScrollingUp: Boolean) {
        _uiState.update { it.copy(isTopBarVisible = isScrollingUp) }
    }
}

data class CommunityUiState(
    val selectedTab: Tab = Tab.Feed,
    val isTopBarVisible: Boolean = true
)

enum class Tab {
    Feed, Chat, Meetup
}

data class MeetupItemModel(
    val title: String,
    val dateTime: String,
    val attendeeCount: Int
)
