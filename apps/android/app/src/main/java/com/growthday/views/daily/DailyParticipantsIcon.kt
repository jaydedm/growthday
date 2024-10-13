package com.growthday.views.daily

import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Group
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import com.growthday.models.ParticipantDetails

@Composable
fun DailyParticipantsIcon(
    participants: List<ParticipantDetails>,
    openParticipantsList: (List<ParticipantDetails>) -> Unit,
) {
    Row(
        modifier = Modifier
            .border(1.dp, Color.Gray, RoundedCornerShape(8.dp))
            .padding(horizontal = 8.dp, vertical = 4.dp)
    ) {
        Box(
            modifier = Modifier
                .padding(end = 4.dp)
                .clickable {
                    openParticipantsList(participants)
                }
        ) {
            Icon(
                imageVector = Icons.Outlined.Group,
                contentDescription = "participants icon",
                tint = Color.Gray
            )
        }
        Text(
            text = participants.size.toString(),
            color = Color.Gray
        )
    }
}
