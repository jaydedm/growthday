package com.growthday.views.lifescores

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.KeyboardArrowDown
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.growthday.R
import com.growthday.models.LifescoreTimeRange
import com.growthday.models.LifescoreType
import com.growthday.navigation.LocalLifescoreViewModelProvider

@Composable
fun LifescoreTimeRangeFilter() {

    val viewModel = LocalLifescoreViewModelProvider.current
    val timeRangeFilter by viewModel.timeRangeFilter.collectAsState()
    val lifescoreType by viewModel.lifescoreType.collectAsState()
    val expanded = remember { mutableStateOf(false) }

    val onMenuItemClick = fun(timeRange: LifescoreTimeRange) {
        viewModel.setTimeRangeFilter(timeRange)
        expanded.value = false

        if (timeRange != timeRangeFilter && lifescoreType == LifescoreType.DAILY) {
            viewModel.getDailyLifescores(timeRange.daysInt.toLong())
        }

        if (timeRange != timeRangeFilter && lifescoreType == LifescoreType.WHOLE_LIFE) {
            viewModel.getWholeLifeLifescores(timeRange.daysInt.toLong())
        }
    }

    Box {
        Row(
            modifier = Modifier
                .border(
                    BorderStroke(1.dp, color = MaterialTheme.colorScheme.surface),
                    RoundedCornerShape(10.dp)
                )
                .padding(6.dp)
                .clickable {
                    expanded.value = true
                }
        ) {
            Text(text = timeRangeFilter.displayName)
            Icon(
                imageVector = Icons.Outlined.KeyboardArrowDown,
                contentDescription = stringResource(R.string.delete),
                tint = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.size(24.dp)
            )
        }
        DropdownMenu(
            expanded = expanded.value,
            onDismissRequest = { expanded.value = false },
            modifier = Modifier.background(MaterialTheme.colorScheme.surface)
        ) {
            LifescoreTimeRange.values().forEach { timeRange ->
                DropdownMenuItem(
                    text = { Text(text = timeRange.displayName) },
                    onClick = { onMenuItemClick(timeRange) },
                )
            }
        }
    }
}
