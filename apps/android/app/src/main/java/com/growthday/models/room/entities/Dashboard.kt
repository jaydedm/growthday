package com.growthday.models.room.entities

import androidx.room.Entity
import androidx.room.PrimaryKey
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.CdnImage
import com.amplifyframework.datastore.generated.model.DashboardCardItemType
import com.growthday.models.LifescoreType
import com.growthday.services.api.requests.DashboardCardItem
import java.util.Date

@Entity("dashboard_card_item")
data class DashboardCardItemModel(
    @PrimaryKey val id: String,
    val order: Int,
    val type: DashboardCardItemType?,
    val image: CdnImage?,
    val entityId: String?,
    val customPrompt: String?,
    val assessmentType: LifescoreType?,
    val date: Date,
    val createdAt: Temporal.DateTime?,
    val updatedAt: Temporal.DateTime?
) {
    companion object {
        fun from(item: DashboardCardItem) = DashboardCardItemModel(
            id = item.id,
            order = item.order,
            type = item.type,
            image = item.image,
            entityId = item.entityId,
            customPrompt = item.customPrompt,
            assessmentType = item.assessmentType,
            date = item.date.toDate(),
            createdAt = item.createdAt,
            updatedAt = item.updatedAt
        )
    }
}
