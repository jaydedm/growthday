package com.growthday.models.room.entities

import androidx.room.Embedded
import androidx.room.Entity
import androidx.room.PrimaryKey
import androidx.room.Relation
import com.amplifyframework.core.model.temporal.Temporal
import com.growthday.services.api.requests.DashboardProgressItem
import java.util.Date

@Entity("growth_loop")
data class GrowthLoopModel(
    @PrimaryKey val date: Date,
    val owner: String,
    val completeTime: Temporal.DateTime?
)

@Entity("growth_loop_step")
data class GrowthLoopStepModel(
    @PrimaryKey val stepId: String,
    val date: Date,
    val completeTime: Temporal.DateTime?
) {
    fun toDashboardProgressItem(): DashboardProgressItem {
        return DashboardProgressItem(
            parentId = stepId,
            completeTime = completeTime
        )
    }
}

data class GrowthLoopProgressModel(
    @Embedded val growthLoop: GrowthLoopModel,
    @Relation(
        parentColumn = "date",
        entityColumn = "date"
    )
    val growthLoopSteps: List<GrowthLoopStepModel>
)
