package com.growthday.views

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.growthday.models.LocalCalendarViewModelProvider
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.getCurrentLocalDate
import kotlinx.datetime.DateTimeUnit
import kotlinx.datetime.DayOfWeek
import kotlinx.datetime.LocalDate
import kotlinx.datetime.plus

@Composable
fun WeeklyCalendarView(futureDatesEnabled: Boolean = false) {
    val calendarViewModel = LocalCalendarViewModelProvider.current
    val selectedWeek by calendarViewModel.selectedWeek.collectAsState()
    val currentWeek by calendarViewModel.currentWeek.collectAsState()
    val dates: List<LocalDate> = (0..6).map { selectedWeek.sundayStart.plus(it, DateTimeUnit.DAY) }
    var dragDirection by remember { mutableIntStateOf(0) }
    var lastNonZeroDragDirection by remember { mutableIntStateOf(0) }

    fun canViewNextWeek(): Boolean {
        val currentWeekStart = currentWeek.sundayStart
        val selectedWeekStart = selectedWeek.sundayStart
        return (currentWeekStart != selectedWeekStart || futureDatesEnabled)
    }

    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .height(75.dp)
            .pointerInput(Unit) {
                detectHorizontalDragGestures(
                    onDragEnd = {
                        when {
                            dragDirection > 50 -> calendarViewModel.showPreviousWeek()
                            dragDirection < -50 -> calendarViewModel.showNextWeek()
                        }
                        if (dragDirection != 0) {
                            lastNonZeroDragDirection = dragDirection
                        }
                        dragDirection = 0
                    },
                    onDragCancel = {
                        if (dragDirection != 0) {
                            lastNonZeroDragDirection = dragDirection
                        }
                        dragDirection = 0
                    },
                    onHorizontalDrag = { change, dragAmount ->
                        val canDrag = (dragAmount < 0 && canViewNextWeek()) || dragAmount > 0
                        if (canDrag) {
                            change.consume()
                            dragDirection += dragAmount.toInt()
                            if (dragDirection != 0) {
                                lastNonZeroDragDirection = dragDirection
                            }
                        }
                    }
                )
            },
        color = MaterialTheme.colorScheme.surfaceContainerLow
    ) {
        AnimatedContent(
            targetState = dates,
            transitionSpec = {
                val (slideIn, slideOut) = if (lastNonZeroDragDirection > 0) {
                    // Slide to show previous week
                    slideInHorizontally { width -> -width } to slideOutHorizontally { width -> width }
                } else {
                    // Slide to show next week
                    slideInHorizontally { width -> width } to slideOutHorizontally { width -> -width }
                }
                (slideIn + fadeIn()).togetherWith(slideOut + fadeOut())
            }
        ) { targetDates ->
            WeekView(
                dates = targetDates,
                futureDatesEnabled
            )
        }
    }
}

@Composable
fun WeekView(
    dates: List<LocalDate>,
    futureDatesEnabled: Boolean
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .heightIn(0.dp, 75.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceEvenly
    ) {
        dates.forEach { date ->
            DayView(
                date = date,
                futureDatesEnabled = futureDatesEnabled
            )
        }
    }
}

@Composable
// TODO: Localize
fun DayView(date: LocalDate, futureDatesEnabled: Boolean) {
    val focusManager = LocalFocusManager.current
    val calendarViewModel = LocalCalendarViewModelProvider.current
    val selectedDate by calendarViewModel.selectedDate.collectAsState()
    val currentDate = getCurrentLocalDate()

    val dayNameColor = when {
        date == selectedDate -> MaterialTheme.colorScheme.secondary
        (date <= currentDate && date != selectedDate) -> MaterialTheme.colorScheme.onSurface
        else -> MaterialTheme.colorScheme.onSurface.copy(alpha = 0.4f)
    }

    val dayNumberColor = when {
        date == selectedDate -> MaterialTheme.colorScheme.background
        date <= currentDate && date != selectedDate -> MaterialTheme.colorScheme.onSurface
        else -> MaterialTheme.colorScheme.onSurface.copy(alpha = 0.4f)
    }

    val clickable = if (date <= currentDate || futureDatesEnabled) {
        Modifier.clickable {
            calendarViewModel.selectDate(date)
            focusManager.clearFocus()
        }
    } else {
        Modifier.clickable {
            focusManager.clearFocus()
        }
    }

    val bubbleColor = if (date == selectedDate)
        MaterialTheme.colorScheme.secondary else Color.Transparent

    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
        modifier = clickable
            .padding(4.dp)
            .width(50.dp)
            .fillMaxHeight()
            .background(
                color = if (date == currentDate)
                    MaterialTheme.colorScheme.background else Color.Transparent,
            )
    ) {
        // Day of week abbreviation
        Text(
            text = when (date.dayOfWeek) {
                DayOfWeek.SUNDAY -> "S"
                DayOfWeek.MONDAY -> "M"
                DayOfWeek.TUESDAY -> "T"
                DayOfWeek.WEDNESDAY -> "W"
                DayOfWeek.THURSDAY -> "Th"
                DayOfWeek.FRIDAY -> "F"
                DayOfWeek.SATURDAY -> "Sa"
            },
            style = typography(textVariant = TextVariant.BodySmall),
            color = dayNameColor
        )

        Spacer(modifier = Modifier.padding(2.dp))

        // Date number
        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier
                .size(32.dp)
                .clip(CircleShape)
                .background(bubbleColor)
        ) {
            Text(
                text = date.dayOfMonth.toString(),
                fontSize = 16.sp,
                fontWeight = if (date == selectedDate) FontWeight.Bold else FontWeight.Normal,
                color = dayNumberColor
            )
        }
    }
}
