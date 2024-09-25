package com.growthday.models

import androidx.compose.runtime.compositionLocalOf
import androidx.lifecycle.ViewModel
import com.growthday.utils.getCurrentLocalDate
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.update
import kotlinx.datetime.DateTimeUnit
import kotlinx.datetime.LocalDate
import kotlinx.datetime.minus
import kotlinx.datetime.plus

class CalendarViewModel : ViewModel() {
    companion object {
        private val CURRENT_DATE = getCurrentLocalDate()
    }

    private val _currentWeek = MutableStateFlow(WeekData(CURRENT_DATE))
    private val _selectedDate = MutableStateFlow(CURRENT_DATE)
    private val _selectedWeek = MutableStateFlow(WeekData(CURRENT_DATE))
    val selectedDate: StateFlow<LocalDate> = _selectedDate
    val selectedWeek: StateFlow<WeekData> = _selectedWeek
    val currentWeek: StateFlow<WeekData> = _currentWeek

    fun selectDate(date: LocalDate) {
        _selectedDate.update { date }
    }

    fun showPreviousWeek() {
        val previousWeekStart = _selectedWeek.value.sundayStart.minus(7, DateTimeUnit.DAY)
        _selectedWeek.update {
            WeekData(previousWeekStart)
        }
    }

    fun showNextWeek() {
        val nextWeekStart = _selectedWeek.value.sundayStart.plus(7, DateTimeUnit.DAY)
        _selectedWeek.update {
            WeekData(nextWeekStart)
        }
    }
}

data class WeekData(val baseDate: LocalDate) {
    val sundayStart: LocalDate =
        baseDate.minus((baseDate.dayOfWeek.ordinal + 1) % 7, DateTimeUnit.DAY)
}

val LocalCalendarViewModelProvider =
    compositionLocalOf<CalendarViewModel> { error("No CalendarViewModel provided") }
