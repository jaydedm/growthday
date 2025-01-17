package com.growthday.extensions

import com.amplifyframework.datastore.generated.model.ChecklistItem
import com.amplifyframework.datastore.generated.model.ItemFrequency
import kotlinx.datetime.Instant
import kotlinx.datetime.LocalDate
import kotlinx.datetime.TimeZone
import kotlinx.datetime.toLocalDateTime

fun ChecklistItem.getLocalDate(): LocalDate {
    val utcInstant = Instant.parse("${date}T00:00:00Z")
    return utcInstant.toLocalDateTime(TimeZone.currentSystemDefault()).date
}

fun ChecklistItem.getLocalEndDate(): LocalDate? {
    return endDate?.let {
        val utcInstant = Instant.parse("${endDate}T00:00:00Z")
        utcInstant.toLocalDateTime(TimeZone.currentSystemDefault()).date
    }
}

fun ChecklistItem.isRecurring(): Boolean {
    return endDate == null && frequency != ItemFrequency.NONE
}
