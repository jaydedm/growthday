package com.growthday.models.room.converters

import androidx.room.TypeConverter
import com.amplifyframework.datastore.generated.model.DashboardCardItemAssessmentType
import com.amplifyframework.datastore.generated.model.DashboardCardItemType

class DashboardConverter {
    @TypeConverter
    fun fromDashboardCardItemType(value: DashboardCardItemType?): String? {
        return value?.name
    }

    @TypeConverter
    fun toDashboardCardItemType(value: String?): DashboardCardItemType? {
        return value?.let { DashboardCardItemType.valueOf(it) }
    }

    @TypeConverter
    fun fromDashboardCardItemAssessmentType(value: DashboardCardItemAssessmentType?): String? {
        return value?.name
    }

    @TypeConverter
    fun toDashboardCardItemAssessmentType(value: String?): DashboardCardItemAssessmentType? {
        return value?.let { DashboardCardItemAssessmentType.valueOf(it) }
    }
}
