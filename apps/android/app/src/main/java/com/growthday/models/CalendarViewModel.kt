package com.growthday.models

import androidx.compose.runtime.compositionLocalOf
import androidx.lifecycle.ViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.datetime.*

class CalendarViewModel : ViewModel() {
    companion object {
        val currentDate: LocalDate
            get() {
                val currentMoment = Clock.System.now()
                return currentMoment.toLocalDateTime(TimeZone.currentSystemDefault()).date
            }
    }

    private val _selectedDate = MutableStateFlow(currentDate)
    private val _selectedWeek = MutableStateFlow(WeekData(currentDate))
    private val startOfYear = LocalDate(currentDate.year, 1, 1)
    private val _weeks: List<WeekData> = generateWeeks()

    val selectedDate: StateFlow<LocalDate> = _selectedDate
    val selectedWeek: StateFlow<WeekData> = _selectedWeek
    val totalWeeks = _weeks.size
    val initialWeek = _weeks.indexOfFirst { it.sundayStart <= currentDate && currentDate <= it.sundayStart.plus(6, DateTimeUnit.DAY) }

    fun updateSelectedWeek(weekIndex: Int) {
        if (weekIndex in _weeks.indices) {
            _selectedWeek.value = _weeks[weekIndex]
        }
    }

    fun selectDate(date: LocalDate) {
        _selectedDate.value = date
    }

    data class WeekData(val baseDate: LocalDate) {
        val sundayStart: LocalDate = baseDate.minus((baseDate.dayOfWeek.ordinal + 1) % 7, DateTimeUnit.DAY)
    }

    /**
     * Generates a list of [WeekData], from the current year's start to the current week (inclusive).
     * TODO: Support viewing dates from previous years
     * */
    private fun generateWeeks(): List<WeekData> {
        val weeks = mutableListOf<WeekData>()
        var currentWeekStart = startOfYear
        while (currentWeekStart <= currentDate) {
            weeks.add(WeekData(currentWeekStart))
            currentWeekStart = currentWeekStart.plus(7, DateTimeUnit.DAY)
        }
        return weeks
    }
}

val LocalCalendarViewModelProvider =
    compositionLocalOf<CalendarViewModel> { error("No CalendarViewModel provided") }
