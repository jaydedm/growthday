package com.growthday.views.meetup

import android.content.Context
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.material.icons.outlined.Share
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SheetState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.MeetupLiveState
import com.growthday.R
import com.growthday.extensions.hasStartsInMessage
import com.growthday.models.state.MeetupAction
import com.growthday.models.state.MeetupDetailsState
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.DynamicButton
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MeetupDetailsBottomBar(
    context: Context,
    scope: CoroutineScope,
    notesSheetState: SheetState,
    guidelinesSheetState: SheetState,
    attendingState: SheetState,
    data: MeetupDetailsState.Data,
    id: String,
    onShowNotes: () -> Unit,
    onShowGuidelines: () -> Unit,
    onShowAttending: () -> Unit,
    onMeetupAction: (MeetupAction, String) -> Unit,
    navigateToCameraPreview: () -> Unit,
) {
    val sharedPreferences = context.getSharedPreferences("app_preferences", Context.MODE_PRIVATE)
    Column(modifier = Modifier.navigationBarsPadding()) {
        if (data.meetupLiveState == MeetupLiveState.UPCOMING) {
            data.meetupStartTime.hasStartsInMessage(context)?.let {
                Row(
                    horizontalArrangement = Arrangement.Center,
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(MaterialTheme.colorScheme.onBackground)
                        .padding(8.dp)
                ) {
                    Text(
                        text = it,
                        fontStyle = FontStyle.Italic,
                        style = typography(textVariant = TextVariant.SubHeading2),
                        color = MaterialTheme.colorScheme.onPrimary
                    )
                }
            }
        }
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(MaterialTheme.colorScheme.surfaceContainerLow)
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(vertical = 16.dp, horizontal = 24.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {

                    ActionButton(
                        icon = Icons.Outlined.Share,
                        text = stringResource(R.string.share),
                    ) {
                        data.let {
                            shareMeetup(
                                context = context,
                                shareUrl = it.meetupShareUrl,
                                title = it.meetupTitle
                            )
                        }
                    }

                    Spacer(modifier = Modifier.width(24.dp))

                    ActionButton(
                        icon = Icons.Outlined.Edit,
                        text = stringResource(R.string.take_notes_label),
                    ) {
                        scope.launch {
                            onShowNotes()
                            notesSheetState.show()
                        }
                    }
                }

                val action = when (data.meetupLiveState) {
                    MeetupLiveState.LIVE -> MeetupAction.JOIN
                    MeetupLiveState.ENDED -> MeetupAction.ENDED
                    else -> if (data.isHost) {
                        MeetupAction.START
                    } else if (data.rsvpState.hasRSVP == false) {
                        MeetupAction.RSVP
                    } else {
                        MeetupAction.PREVIEW
                    }
                }

                val buttonText = when (action) {
                    MeetupAction.START -> stringResource(R.string.start)
                    MeetupAction.JOIN -> stringResource(R.string.join)
                    MeetupAction.RSVP -> stringResource(R.string.rsvp)
                    MeetupAction.PREVIEW -> stringResource(R.string.test_video)
                    MeetupAction.ENDED -> null
                }

                buttonText?.let {
                    val isPreview = action == MeetupAction.PREVIEW
                    val isRsvp = action == MeetupAction.RSVP
                    val contentColor = if (isRsvp) {
                        Color.White
                    } else {
                        MaterialTheme.colorScheme.onPrimary
                    }

                    DynamicButton(
                        text = it,
                        isOutlined = isPreview,
                        contentColor = contentColor,
                        onClick = {
                            when {
                                isPreview -> {
                                    navigateToCameraPreview()
                                }

                                isRsvp -> {
                                    scope.launch {
                                        if (!sharedPreferences.getBoolean(
                                                "hasShownGuidelines",
                                                false
                                            )
                                        ) {
                                            onShowGuidelines()
                                            guidelinesSheetState.show()
                                            sharedPreferences.edit()
                                                .putBoolean("hasShownGuidelines", true).apply()
                                        } else {
                                            onShowAttending()
                                            attendingState.show()
                                        }
                                    }
                                }

                                else -> {
                                    onMeetupAction(action, id)
                                }
                            }
                        }
                    )
                }
            }
        }
    }
}

@Composable
private fun ActionButton(
    icon: ImageVector,
    text: String,
    onClick: () -> Unit,
) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Box(
            modifier = Modifier
                .size(48.dp)
                .clip(RoundedCornerShape(12.dp))
                .background(MaterialTheme.colorScheme.surfaceVariant)
                .clickable(onClick = onClick),
            contentAlignment = Alignment.Center
        ) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                modifier = Modifier.size(28.dp),
                tint = MaterialTheme.colorScheme.onSurface
            )
        }
        Text(
            text = text,
            style = typography(textVariant = TextVariant.Caption),
            color = MaterialTheme.colorScheme.onSurface,
            textAlign = TextAlign.Center,
            modifier = Modifier.padding(top = 4.dp)
        )
    }
}
