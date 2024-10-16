package com.growthday.utils

import android.content.Context
import android.content.Intent
import android.provider.CalendarContract
import com.amplifyframework.core.model.temporal.Temporal
import java.util.Calendar

fun addToCalendar(
    context: Context,
    title: String,
    startTime: Temporal.DateTime?,
    duration: Double?,
    agenda: String,
) {
    if (startTime != null && duration != null) {
        val startDate = startTime.toDate()

        val endDate = Calendar.getInstance().apply {
            time = startDate
            add(Calendar.MINUTE, (duration * 60).toInt())
        }.time

        val intent = Intent(Intent.ACTION_INSERT).apply {
            data = CalendarContract.Events.CONTENT_URI
            putExtra(CalendarContract.Events.TITLE, title)
            putExtra(CalendarContract.EXTRA_EVENT_BEGIN_TIME, startDate.time)
            putExtra(CalendarContract.EXTRA_EVENT_END_TIME, endDate.time)
            putExtra(CalendarContract.Events.DESCRIPTION, agenda)
        }

        context.startActivity(intent)
    }
}
