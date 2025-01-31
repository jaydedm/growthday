package com.growthday.models.state

data class TabState(val selectedTab: Tab = Tab.Feed)

enum class Tab(val value: String) {
    Feed("feed"), Chat("chat"), Meetup("meetups");

    companion object {
        fun fromValue(value: String) = Tab.entries.firstOrNull { it.value == value }
    }
}
