package com.growthday.models.room.converters

import androidx.room.TypeConverter
import com.growthday.models.LifescoreType

class LifescoreTypeConverter {
    @TypeConverter
    fun fromLifescoreType(value: LifescoreType?): String? {
        return value?.name
    }

    @TypeConverter
    fun toLifescoreType(value: String?): LifescoreType? {
        return value?.let { LifescoreType.valueOf(it) }
    }
}
