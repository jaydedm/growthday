package com.growthday.models.room.converters

import androidx.room.TypeConverter
import com.amplifyframework.core.model.temporal.Temporal

class TemporalConverter {
    @TypeConverter
    fun fromTemporalDateTime(value: Temporal.DateTime?): String? {
        return value?.format()
    }

    @TypeConverter
    fun toTemporalDateTime(value: String?): Temporal.DateTime? {
        return value?.let { Temporal.DateTime(it) }
    }
}
