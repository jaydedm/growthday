package com.growthday.views.journal

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.unit.dp

@Composable
fun DummyStepTracker(
    modifier: Modifier = Modifier,
) {
    Row(modifier = modifier) {
        (1..10).forEach { number ->
            var filled = true

            if (number == 10) {
                filled = false
            }

            Box(
                modifier = Modifier
                    .clip(CircleShape)
                    .width(10.dp)
                    .height(10.dp)
                    .border(
                        width = if (filled) {
                            1.dp
                        } else {
                            0.dp
                        },
                        color = MaterialTheme.colorScheme.secondary,
                        shape = CircleShape
                    )
                    .background(
                        if (filled) {
                            MaterialTheme.colorScheme.secondary
                        } else {
                            MaterialTheme.colorScheme.tertiary
                        }
                    )
            )

            if (number != 10) {
                Spacer(modifier = Modifier.width(12.dp))
            }
        }
    }
}
