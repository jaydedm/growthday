package com.growthday.models.room.converters

import androidx.room.TypeConverter
import java.time.LocalDate
import java.time.ZoneId
import java.util.Date

class DateConverter {
    @TypeConverter
    fun fromString(value: String?): Date? {
        return value?.let {
            val localDate = LocalDate.parse(it)
            Date.from(localDate.atStartOfDay(ZoneId.systemDefault()).toInstant())
        }
    }

    @TypeConverter
    fun toString(date: Date?): String? {
        return date?.let {
            val localDate = it.toInstant().atZone(ZoneId.systemDefault()).toLocalDate()
            localDate.toString()
        }
    }
}
