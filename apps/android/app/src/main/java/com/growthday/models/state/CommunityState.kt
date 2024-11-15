package com.growthday.models.state

import com.growthday.models.MeetupDetails

sealed interface CommunityState {
    sealed interface Initial : CommunityState {
        data object Loading : Initial
        data object Error : Initial
    }

    data class Data(
        val exploreMeetupList: List<MeetupDetails>,
        val goingMeetupList: List<MeetupDetails>,
        val hostingMeetupList: List<MeetupDetails>,
        val tabState: TabState,
        val userProfileId: String,
        val userAvatar: String
    ) : CommunityState
}

data class TabState(val selectedTab: Tab = Tab.Feed)

enum class Tab {
    Feed, Chat, Meetup
}
