package com.growthday.models.state

import com.amplifyframework.datastore.generated.model.Meetup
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
    ) : CommunityState
}

data class TabState(
    val selectedTab: Tab = Tab.Feed,
    val isTopBarVisible: Boolean = true,
)

enum class Tab {
    Feed, Chat, Meetup
}
