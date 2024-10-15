package com.growthday.views.daily

import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.text.BasicText
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.MicOff
import androidx.compose.material.icons.filled.MoreVert
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.MenuDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.growthday.R
import com.growthday.models.ParticipantDetails
import com.growthday.styles.TextVariant
import com.growthday.styles.typography

@Composable
fun DailyParticipantsSheet(
    initialParticipants: List<ParticipantDetails>,
    onMuteUser: (ParticipantDetails) -> Unit,
    onRemoveUser: (ParticipantDetails) -> Unit,
    isHost: Boolean,
) {
    var participants by remember { mutableStateOf(initialParticipants) }
    val localUser = participants.firstOrNull { it.id is ParticipantDetails.Id.Local }
    val sortedParticipants = listOfNotNull(localUser) + participants.filter { it != localUser }

    Box(
        modifier = Modifier
            .fillMaxHeight(0.95f)
            .fillMaxWidth()
            .padding(horizontal = 24.dp)
    ) {
        Column(modifier = Modifier.fillMaxSize()) {
            Text(
                text = stringResource(R.string.participants_total, participants.size),
                style = typography(textVariant = TextVariant.Heading3),
                modifier = Modifier
                    .align(Alignment.CenterHorizontally)
                    .padding(bottom = 16.dp)
            )

            LazyColumn(modifier = Modifier.fillMaxSize()) {
                items(sortedParticipants) { participant ->
                    ParticipantRow(
                        participant = participant,
                        isHost = isHost,
                        isLocalUser = (localUser?.id == participant.id),
                        onMuteUser = onMuteUser,
                        onRemoveUser = { user ->
                            participants = participants.filter { it.id != participant.id }
                            onRemoveUser(user)
                        }
                    )
                }
            }
        }
    }
}

@Composable
fun ParticipantRow(
    participant: ParticipantDetails,
    isHost: Boolean,
    isLocalUser: Boolean,
    onMuteUser: (ParticipantDetails) -> Unit,
    onRemoveUser: (ParticipantDetails) -> Unit,
) {
    var expanded by remember { mutableStateOf(false) }
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 8.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = participant.username,
                style = typography(textVariant = TextVariant.SubHeading1)
            )
            if (isLocalUser) {
                Text(
                    text = stringResource(R.string.you),
                    style = typography(textVariant = TextVariant.SubHeading1),
                    modifier = Modifier.padding(start = 4.dp)
                )
            }
        }
        if (isHost && !isLocalUser) {
            Box(modifier = Modifier.clickable { expanded = true }) {
                Icon(
                    imageVector = Icons.Default.MoreVert,
                    contentDescription = "more options",
                    modifier = Modifier.size(24.dp),
                    tint = MaterialTheme.colorScheme.onBackground
                )

                DropdownMenu(
                    expanded = expanded,
                    onDismissRequest = { expanded = false },
                ) {
                    DropdownMenuItem(
                        text = {
                            BasicText(stringResource(R.string.mute))
                        },
                        onClick = {
                            expanded = false
                            onMuteUser(participant)
                        },
                        modifier = Modifier.fillMaxWidth(),
                        leadingIcon = {
                            Icon(
                                imageVector = Icons.Default.MicOff,
                                contentDescription = "mute user"
                            )
                        },
                        trailingIcon = null,
                        enabled = true,
                        colors = MenuDefaults.itemColors(),
                        contentPadding = PaddingValues(8.dp),
                        interactionSource = remember { MutableInteractionSource() }
                    )

                    DropdownMenuItem(
                        text = {
                            BasicText(stringResource(R.string.remove))
                        },
                        onClick = {
                            expanded = false
                            onRemoveUser(participant)
                        },
                        modifier = Modifier.fillMaxWidth(),
                        leadingIcon = {
                            Icon(
                                imageVector = Icons.Default.Delete,
                                contentDescription = "remove user",
                                tint = Color.Red
                            )
                        },
                        trailingIcon = null,
                        enabled = true,
                        colors = MenuDefaults.itemColors(),
                        contentPadding = PaddingValues(8.dp),
                        interactionSource = remember { MutableInteractionSource() }
                    )
                }
            }
        }
    }
}
