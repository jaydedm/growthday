package com.growthday.views

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.growthday.models.CalendarViewModel
import com.growthday.models.LocalCalendarViewModelProvider
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import kotlinx.datetime.DateTimeUnit
import kotlinx.datetime.DayOfWeek
import kotlinx.datetime.LocalDate
import kotlinx.datetime.plus

@Composable
fun WeeklyCalendarView() {
    val calendarViewModel = LocalCalendarViewModelProvider.current
    val selectedWeek by calendarViewModel.selectedWeek.collectAsState()
    val dates: List<LocalDate> = (0..6).map { selectedWeek.sundayStart.plus(it, DateTimeUnit.DAY) }

    val pagerState = rememberPagerState(
        initialPage = calendarViewModel.initialWeek,
        pageCount = { calendarViewModel.totalWeeks }
    )

    LaunchedEffect(pagerState.currentPage) {
        calendarViewModel.updateSelectedWeek(pagerState.currentPage)
    }

    Spacer(modifier = Modifier.padding(4.dp))

    HorizontalPager(
        modifier = Modifier
            .fillMaxWidth()
            .background(MaterialTheme.colorScheme.surfaceContainerLow)
            .height(75.dp),
        state = pagerState,
    ) {
        WeekView(dates)
    }
}


@Composable
fun WeekView(dates: List<LocalDate>) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .heightIn(0.dp, 75.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceEvenly
    ) {
        dates.forEach { date ->
            DayView(date = date)
        }
    }
}

@Composable
// TODO: Localize
fun DayView(date: LocalDate) {
    val calendarViewModel = LocalCalendarViewModelProvider.current
    val selectedDate by calendarViewModel.selectedDate.collectAsState()

    val dayNameColor = when {
        date == selectedDate -> MaterialTheme.colorScheme.secondary
        date <= CalendarViewModel.currentDate && date != selectedDate -> MaterialTheme.colorScheme.onSurface
        else -> MaterialTheme.colorScheme.onSurface.copy(alpha = 0.4f)
    }

    val dayNumberColor = when {
        date == selectedDate -> MaterialTheme.colorScheme.background
        date <= CalendarViewModel.currentDate && date != selectedDate -> MaterialTheme.colorScheme.onSurface
        else -> MaterialTheme.colorScheme.onSurface.copy(alpha = 0.4f)
    }

    val clickable = if (date <= CalendarViewModel.currentDate) {
        Modifier.clickable { calendarViewModel.selectDate(date) }
    } else {
        Modifier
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
                color = if (date == CalendarViewModel.currentDate)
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
