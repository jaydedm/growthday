package com.growthday.views.dashboard

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.VerticalDivider
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.growthday.R
import com.growthday.enums.DailyStreakStatus
import com.growthday.extensions.abbreviation
import com.growthday.models.state.StreakState
import com.growthday.navigation.LocalAuthNavController
import com.growthday.navigation.Screen
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.getCurrentLocalDate
import kotlinx.datetime.DayOfWeek
import kotlinx.datetime.TimeZone
import kotlinx.datetime.atStartOfDayIn
import java.time.ZoneId

@Composable
fun ActiveStreakIndicator(
    state: StreakState,
) {
    when (state) {
        is StreakState.Data -> {
            Content(state)
        }

        is StreakState.Error -> {
            println("Error")
        }

        is StreakState.Loading -> {
            println("Loading")
        }
    }
}

@Composable
private fun Content(
    state: StreakState.Data
) {
    val navController = LocalAuthNavController.current
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clickable {
                navController.navigate(Screen.Leaderboards.route)
            }
            .shadow(2.dp)
            .background(MaterialTheme.colorScheme.surfaceVariant)
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceAround,
            modifier = Modifier
                .fillMaxWidth()
                .height(50.dp)
                .padding(horizontal = 16.dp)
        ) {
            StreakCounter(
                state,
                modifier = Modifier
                    .height(35.dp)
                    .width(24.dp)
            )
            VerticalDivider(
                color = Color.Gray,
                modifier = Modifier.height(32.dp)
            )
            Days(state)
        }
    }
}

@Composable
private fun Days(state: StreakState.Data) {

    @Composable
    fun outlineColor(status: DailyStreakStatus): Color {
        return if (status == DailyStreakStatus.CURRENT) {
            MaterialTheme.colorScheme.secondary
        } else {
            Color.Transparent
        }
    }

    @Composable
    fun abbreviationColor(status: DailyStreakStatus): Color {
        return when (status) {
            DailyStreakStatus.CURRENT -> MaterialTheme.colorScheme.secondary
            DailyStreakStatus.COMPLETE -> MaterialTheme.colorScheme.background
            DailyStreakStatus.INCOMPLETE -> Color.Gray
        }
    }

    @Composable
    fun backgroundColor(status: DailyStreakStatus): Color {
        return when (status) {
            DailyStreakStatus.CURRENT -> Color.Transparent
            DailyStreakStatus.COMPLETE -> MaterialTheme.colorScheme.secondary
            DailyStreakStatus.INCOMPLETE -> MaterialTheme.colorScheme.surface
        }
    }

    val sundayStart = listOf(
        DayOfWeek.SUNDAY,
        DayOfWeek.MONDAY,
        DayOfWeek.TUESDAY,
        DayOfWeek.WEDNESDAY,
        DayOfWeek.THURSDAY,
        DayOfWeek.FRIDAY,
        DayOfWeek.SATURDAY
    )

    sundayStart.forEachIndexed { index, day ->
        state.weeklyStreakStatus.getOrNull(index)?.let { status ->
            Box(
                modifier = Modifier
                    .size(32.dp)
                    .background(
                        color = backgroundColor(status),
                        shape = CircleShape
                    )
                    .border(
                        width = 1.dp,
                        color = outlineColor(status),
                        shape = CircleShape
                    ),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = day.abbreviation(),
                    style = MaterialTheme.typography.bodySmall,
                    color = abbreviationColor(status)
                )
            }
        }
    }
}

@Composable
    /**
     * A composable that displays an active/highest streak count with a flame icon.
     *
     * @param streakData The user's current streak state
     * @param canShowHighestStreakCount Whether or not the counter can show the highest monthly count
     * @param modifier Modifier to be applied to the flame icon
     * @param spacing The space between the count text and flame icon
     * @param countTextVariant The [TextVariant] to use for the count
     *
     */
fun StreakCounter(
    streakData: StreakState.Data,
    canShowHighestStreakCount: Boolean = false,
    modifier: Modifier = Modifier,
    spacing: Dp = 8.dp,
    countTextVariant: TextVariant = TextVariant.Heading5
) {

    fun calculateHighestStreakCount(): Int {
        val isFirstDayOfMonth = getCurrentLocalDate().dayOfMonth == 1

        val activeStreakStartMonth =
            streakData.streaks.firstOrNull()?.startDate?.toDate()?.toInstant()
                ?.atZone(ZoneId.of("UTC"))?.toLocalDate()?.month

        val didActiveStreakStartThisMonth = getCurrentLocalDate().month == activeStreakStartMonth

        val isTodaysGrowthLoopComplete = streakData.streaks.any { streak ->
            streak.startDate.toDate().toInstant()
                .atZone(ZoneId.of("UTC"))
                .toLocalDate()
                .atStartOfDay() == getCurrentLocalDate().atStartOfDayIn(TimeZone.currentSystemDefault())
        }

        return when {
            isFirstDayOfMonth && isTodaysGrowthLoopComplete -> 1
            isFirstDayOfMonth -> streakData.highestMonthlyCount // First day of the month with no completed growth loop
            streakData.activeCount > streakData.highestMonthlyCount && didActiveStreakStartThisMonth -> streakData.activeCount // If the current active streak began this month, and its higher than the user's current highest streak for the month
            else -> streakData.highestMonthlyCount // If highest monthly streak count is higher than the current month's active streak count
        }
    }

    val streakCount = if (canShowHighestStreakCount.not()) {
        streakData.activeCount
    } else {
        calculateHighestStreakCount()
    }

    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(spacing),
    ) {
        Text(
            "$streakCount",
            style = typography(countTextVariant)
        )
        Icon(
            painter = painterResource(R.drawable.streak_icon),
            contentDescription = "Flame",
            tint = MaterialTheme.colorScheme.secondary,
            modifier = modifier,
        )
    }
}
