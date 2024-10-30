package com.growthday.views.daily

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Mic
import androidx.compose.material.icons.filled.MicOff
import androidx.compose.material.icons.filled.MoreVert
import androidx.compose.material.icons.filled.Videocam
import androidx.compose.material.icons.filled.VideocamOff
import androidx.compose.material.icons.outlined.ChatBubbleOutline
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.unit.dp

@Composable
fun DailyBottomControls(
    micEnabled: Boolean,
    camEnabled: Boolean,
    shouldShowMoreOptions: Boolean = false,
    shouldShowNotes: Boolean = false,
    shouldShowChat: Boolean = false,
    toggleMic: () -> Unit,
    toggleCam: () -> Unit,
    showMoreOptions: () -> Unit,
    showNotes: () -> Unit,
    showChat: () -> Unit,
) {
    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.Center,
        modifier = Modifier
            .fillMaxWidth()
            .padding(16.dp)
    ) {
        Box(
            modifier = Modifier
                .size(48.dp)
                .clip(RoundedCornerShape(10.dp))
                .background(MaterialTheme.colorScheme.surfaceContainerLowest)
                .clickable(onClick = toggleMic),
            contentAlignment = Alignment.Center
        ) {
            Icon(
                imageVector = if (micEnabled) {
                    Icons.Default.Mic
                } else {
                    Icons.Default.MicOff
                },
                contentDescription = "mic button",
                modifier = Modifier.size(28.dp),
                tint = MaterialTheme.colorScheme.surfaceDim
            )
        }

        Spacer(modifier = Modifier.width(18.dp))

        Box(
            modifier = Modifier
                .size(48.dp)
                .clip(RoundedCornerShape(10.dp))
                .background(MaterialTheme.colorScheme.surfaceContainerLowest)
                .clickable(onClick = toggleCam),
            contentAlignment = Alignment.Center
        ) {
            Icon(
                imageVector = if (camEnabled) {
                    Icons.Default.Videocam
                } else {
                    Icons.Default.VideocamOff
                },
                contentDescription = "cam button",
                modifier = Modifier.size(28.dp),
                tint = MaterialTheme.colorScheme.surfaceDim
            )
        }

        if (shouldShowChat) {
            Spacer(modifier = Modifier.width(18.dp))

            Box(
                modifier = Modifier
                    .size(48.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .background(MaterialTheme.colorScheme.surfaceContainerLowest)
                    .clickable(onClick = showChat),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = Icons.Outlined.ChatBubbleOutline,
                    contentDescription = "chat button",
                    modifier = Modifier.size(28.dp),
                    tint = MaterialTheme.colorScheme.surfaceDim
                )
            }
        }

        if (shouldShowNotes) {
            Spacer(modifier = Modifier.width(18.dp))

            Box(
                modifier = Modifier
                    .size(48.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .background(MaterialTheme.colorScheme.surfaceContainerLowest)
                    .clickable(onClick = showNotes),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = Icons.Outlined.Edit,
                    contentDescription = "notes button",
                    modifier = Modifier.size(28.dp),
                    tint = MaterialTheme.colorScheme.surfaceDim
                )
            }
        }

        if (shouldShowMoreOptions) {
            Spacer(modifier = Modifier.width(18.dp))

            Box(
                modifier = Modifier
                    .size(48.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .background(MaterialTheme.colorScheme.surfaceContainerLowest)
                    .clickable(onClick = showMoreOptions),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = Icons.Default.MoreVert,
                    contentDescription = "more options button",
                    modifier = Modifier.size(28.dp),
                    tint = MaterialTheme.colorScheme.surfaceDim
                )
            }
        }
    }
}
