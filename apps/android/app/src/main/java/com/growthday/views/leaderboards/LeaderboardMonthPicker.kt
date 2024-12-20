package com.growthday.views.leaderboards

import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.graphics.Color
import com.growthday.extensions.isDate
import com.growthday.models.state.LeaderboardState
import com.growthday.screens.LocalLeaderboardViewModelProvider
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.isAfterDayOf
import com.growthday.views.CustomDropdownMenu
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Calendar
import java.util.Date

@Composable
fun LeaderboardMonthPicker() {
    val leaderboardViewmodel = LocalLeaderboardViewModelProvider.current
    val state by leaderboardViewmodel.state.collectAsState()
    val selectedMonth = (state as? LeaderboardState.Data)?.selectedMonth ?: Date()
    var expanded by remember { mutableStateOf(false) }

    if (state is LeaderboardState.Data) {
        CustomDropdownMenu(
            onClick = { expanded = true },
            onDismiss = { expanded = false },
            buttonLabel = getMonthLabel(selectedMonth),
            expanded = expanded,
            menuItems = {
                availableMonths.forEach { month ->
                    DropdownMenuItem(
                        text = {
                            MonthLabel(
                                month = month,
                                selectedMonth = selectedMonth
                            )
                        },
                        onClick = {
                            leaderboardViewmodel.setSelectedMonth(month)
                            expanded = false
                        },
                    )
                }
            }
        )
    }
}

@Composable
private fun MonthLabel(
    month: Date,
    selectedMonth: Date,
) {
    val isSelected = calendar.isDate(
        month,
        selectedMonth,
        Calendar.MONTH
    )

    val label = getMonthLabel(month)

    Text(
        text = label,
        style = typography(TextVariant.Body),
        color =
        if (isSelected)
            MaterialTheme.colorScheme.primary
        else
            Color.Unspecified
    )
}

private fun getMonthLabel(month: Date): String {
    return DateTimeFormatter
        .ofPattern("MMMM yyyy")
        .format(month.toInstant().atZone(ZoneId.systemDefault()).toLocalDate())
}

private val calendar = Calendar.getInstance()

private val availableMonths: List<Date>
    get() {
        val currentDate = Date()
        var monthsAgo = 0..0

        if (calendar.isAfterDayOf(
                Calendar.getInstance().apply {
                    set(2024, Calendar.DECEMBER, 31)
                    set(Calendar.HOUR_OF_DAY, 0)
                    set(Calendar.MINUTE, 0)
                    set(Calendar.SECOND, 0)
                    set(Calendar.MILLISECOND, 0)
                }
            )
        ) {
            monthsAgo = 0..1
        }
        return (monthsAgo).map { monthsAgo ->
            calendar.apply {
                time = currentDate
                add(Calendar.MONTH, -monthsAgo)
            }.time
        }
    }
