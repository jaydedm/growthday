package com.growthday.models.state

import com.growthday.views.dashboard.DashboardShelf
import com.growthday.views.dashboard.GrowthLoopStep

data class DashboardUIState(
    val topBarAlpha: Float,
    val backgroundImageAlpha: Float,
    val currentShelf: DashboardShelf = DashboardShelf.RECOMMENDED_VIDEOS,
    val growthLoopStep: GrowthLoopStep? = null
)
