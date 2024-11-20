package com.growthday.models.state

import com.growthday.models.room.entities.GrowthLoopProgressModel
import com.growthday.views.dashboard.GrowthLoopContentType
import com.growthday.views.dashboard.StreakIndicatorStatus

sealed interface GrowthLoopState {
    data object Loading : GrowthLoopState
    data object Error : GrowthLoopState
    data class Data(
        val progress: GrowthLoopProgressModel,
        val isShowingCompletionModal: Boolean = false,
    ) : GrowthLoopState
}

fun GrowthLoopState.getIndicatorStatusBy(cardId: String): StreakIndicatorStatus {
    if (this !is GrowthLoopState.Data) {
        return StreakIndicatorStatus.INCOMPLETE
    }

    val step = progress.growthLoopSteps.firstOrNull { it.stepId == cardId }

    return step?.let {
        if (step.completeTime != null) {
            StreakIndicatorStatus.COMPLETE
        } else {
            StreakIndicatorStatus.INCOMPLETE
        }
    } ?: run {
        StreakIndicatorStatus.INCOMPLETE
    }
}

