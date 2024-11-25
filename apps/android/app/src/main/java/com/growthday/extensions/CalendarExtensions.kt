package com.growthday.extensions

import java.util.Calendar
import java.util.Calendar.getInstance
import java.util.Date

fun Calendar.isDate(date1: Date, date2: Date, field: Int): Boolean {
    val cal1 = getInstance().apply { time = date1 }
    val cal2 = getInstance().apply { time = date2 }
    return cal1.get(field) == cal2.get(field)
}
