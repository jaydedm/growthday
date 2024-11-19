package com.growthday.models.state

import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.CdnImage
import com.amplifyframework.datastore.generated.model.DashboardCardItemType
import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.RecentlyPlayed
import com.growthday.models.LifescoreType
import com.growthday.models.room.entities.DashboardCardItemModel
import com.growthday.models.state.DashboardCardItemState.Data
import java.util.Date

sealed interface DashboardState {
    data class Data(
        val profileState: ProfileState,
        val streakState: StreakState,
        val recentlyPlayed: List<RecentlyPlayed>? = emptyList(),
        val dashboardCardState: DashboardCardState,
        val growthLoopState: GrowthLoopState
    ) : DashboardState

    sealed interface Initial : DashboardState {
        data object Loading : Initial
        data object Error : Initial
    }
}

sealed interface DashboardCardItemState {
    data object Loading : DashboardCardItemState
    data object Error : DashboardCardItemState
    data class Data(
        val id: String,
        val order: Int,
        val type: DashboardCardItemType?,
        val image: CdnImage?,
        val entity: Entity? = null,
        val customPrompt: String?,
        val assessmentType: LifescoreType?,
        val date: Date,
        val createdAt: Temporal.DateTime?,
        val updatedAt: Temporal.DateTime?
    ) : DashboardCardItemState

    companion object {
        fun from(cardItemModel: DashboardCardItemModel, entity: Entity) = Data(
            id = cardItemModel.id,
            order = cardItemModel.order,
            type = cardItemModel.type,
            image = cardItemModel.image,
            entity = entity,
            customPrompt = cardItemModel.customPrompt,
            assessmentType = cardItemModel.assessmentType,
            date = cardItemModel.date,
            createdAt = cardItemModel.createdAt,
            updatedAt = cardItemModel.updatedAt
        )

        fun from(cardItemModel: DashboardCardItemModel) = Data(
            id = cardItemModel.id,
            order = cardItemModel.order,
            type = cardItemModel.type,
            image = cardItemModel.image,
            customPrompt = cardItemModel.customPrompt,
            assessmentType = cardItemModel.assessmentType,
            date = cardItemModel.date,
            createdAt = cardItemModel.createdAt,
            updatedAt = cardItemModel.updatedAt
        )
    }
}


sealed interface DashboardCardState {
    data object Loading : DashboardCardState
    data object Error : DashboardCardState
    data class Data(
        val dailyFireState: DashboardCardItemState,
        val featuredVideo: DashboardCardItemState,
        val mindsetCardState: DashboardCardItemState,
        val checklistCardState: DashboardCardItemState,
        val eveningReviewCardState: DashboardCardItemState,
    ) : DashboardCardState
}

