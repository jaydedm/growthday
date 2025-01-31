package com.growthday.models

import androidx.lifecycle.ViewModel
import com.growthday.models.state.Tab
import com.growthday.models.state.TabState
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.update

class CommunityViewModel : ViewModel() {

    val tabState = MutableStateFlow(TabState())

    fun onTabSelected(tab: Tab) {
        tabState.update { it.copy(selectedTab = tab) }
    }
}
