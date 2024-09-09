package com.growthday.models

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AccessTime
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.growthday.styles.TextVariant
import com.growthday.styles.typography

@Composable
fun ChallengeStatsIndicator(days: Int, joinCount: Int?) {
    days.let {
        if (it > 0) {
            Row(
                horizontalArrangement = Arrangement.spacedBy(4.dp),
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.padding(horizontal = 4.dp)
            ) {
                Icon(
                    imageVector = Icons.Default.AccessTime,
                    tint = MaterialTheme.colorScheme.surfaceContainerLowest,
                    contentDescription = null,
                    modifier = Modifier.size(20.dp)
                )
                Text(
                    text = "$it day${if (it > 1) "s" else ""}",
                    color = MaterialTheme.colorScheme.surfaceContainerLowest,
                    style = typography(textVariant = TextVariant.BodySmall)
                )
            }
        }
    }

    joinCount?.let {
        if (it > 0) {
            Row(
                horizontalArrangement = Arrangement.spacedBy(4.dp),
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.padding(horizontal = 4.dp)
            ) {
                Icon(
                    imageVector = Icons.Outlined.Person,
                    tint = MaterialTheme.colorScheme.surfaceContainerLowest,
                    contentDescription = null,
                    modifier = Modifier.size(20.dp)
                )
                Text(
                    text = "$it joined",
                    color = MaterialTheme.colorScheme.surfaceContainerLowest,
                    style = typography(textVariant = TextVariant.BodySmall)
                )
            }
        }
    }
}

