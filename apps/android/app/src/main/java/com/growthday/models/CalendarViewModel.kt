package com.growthday.models

import androidx.compose.runtime.compositionLocalOf
import androidx.lifecycle.ViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.datetime.Clock
import kotlinx.datetime.DatePeriod
import kotlinx.datetime.DateTimeUnit
import kotlinx.datetime.LocalDate
import kotlinx.datetime.TimeZone
import kotlinx.datetime.daysUntil
import kotlinx.datetime.isoDayNumber
import kotlinx.datetime.minus
import kotlinx.datetime.plus
import kotlinx.datetime.toLocalDateTime

// TODO: Handle calendars from other locales? ie, lunar calender, etc?
class CalendarViewModel : ViewModel() {
    companion object {
        val currentDate: LocalDate
            get() {
                val currentMoment = Clock.System.now()
                return currentMoment.toLocalDateTime(TimeZone.currentSystemDefault()).date
            }
    }

    private val _selectedDate = MutableStateFlow(currentDate)
    private val _currentWeek = MutableStateFlow(WeekData(currentDate))
    private val startOfYear = LocalDate(currentDate.year, 1, 1)
    private val endOfYear = LocalDate(currentDate.year, 12, 31)

    val selectedDate: StateFlow<LocalDate> = _selectedDate
    val currentWeek: StateFlow<WeekData> = _currentWeek
    val totalWeeks = ((startOfYear.daysUntil(endOfYear) + 1) / 7)
    val initialWeek = getIsoWeekOfYear(currentDate)

    fun updateCurrentWeek(weekIndex: Int) {
        val newDate = startOfYear.plus(weekIndex * 7, DateTimeUnit.DAY)
        _currentWeek.value = WeekData(newDate)
    }

    fun selectDate(date: LocalDate) {
        _selectedDate.value = date
    }

    data class WeekData(val baseDate: LocalDate = currentDate) {
        val sundayStart: LocalDate = baseDate.minus((baseDate.dayOfWeek.ordinal + 1) % 7, DateTimeUnit.DAY)
    }

    private fun getIsoWeekOfYear(date: LocalDate): Int {
        val dayOfWeek = date.dayOfWeek.isoDayNumber
        val nearestThursday = date.plus(DatePeriod(days = 4 - dayOfWeek))
        val dayOfYear = nearestThursday.dayOfYear

        return (dayOfYear - 1) / 7
    }
}

val LocalCalendarViewModelProvider =
    compositionLocalOf<CalendarViewModel> { error("No CalendarViewModel provided") }
