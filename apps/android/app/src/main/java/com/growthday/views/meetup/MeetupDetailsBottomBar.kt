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
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.EntityLiveState.ENDED
import com.amplifyframework.datastore.generated.model.EntityLiveState.LIVE
import com.growthday.R
import com.growthday.models.hasStartsInMessage
import com.growthday.models.state.MeetupAction
import com.growthday.models.state.MeetupDetailsState
import com.growthday.services.analytics.AnalyticsService
import com.growthday.services.analytics.Click
import com.growthday.services.analytics.ElementType
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.Identifiers
import com.growthday.utils.ShareUrls
import com.growthday.views.DynamicButton
import com.growthday.views.ShareContent
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MeetupDetailsBottomBar(
    context: Context,
    scope: CoroutineScope,
    notesSheetState: SheetState,
    data: MeetupDetailsState.Data,
    slugId: String,
    onShowNotes: () -> Unit,
    onMeetupAction: (MeetupAction, String) -> Unit,
    navigateToCameraPreview: () -> Unit,
) {
    Column {
        if (data.meetupLiveState != LIVE) {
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
                        color = MaterialTheme.colorScheme.onSecondary
                    )
                }
            }
        }
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(MaterialTheme.colorScheme.surfaceContainerLow)
                .padding(bottom = 48.dp)
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(vertical = 16.dp, horizontal = 24.dp),
            ) {
                ActionButton(
                    icon = Icons.Outlined.Share,
                    text = stringResource(R.string.share),
                ) {
                    data.let {
                        ShareContent(
                            context = context,
                            shareUrl = it.meetupShareUrl ?: ShareUrls.MEETUP,
                            shareTitle = it.meetupTitle
                                ?: Identifiers.Screens.Meetup.title,
                            shareImage = null
                        )

                        AnalyticsService.track(
                            Click(
                                name = "Meetup Share",
                                type = ElementType.BUTTON,
                                elementId = Identifiers.Screens.Meetup.shareButton
                            )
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

                Spacer(modifier = Modifier.weight(1f))

                val action = when (data.meetupLiveState) {
                    LIVE -> MeetupAction.JOIN
                    ENDED -> MeetupAction.ENDED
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

                val isPreview = action == MeetupAction.PREVIEW
                buttonText?.let {
                    DynamicButton(
                        text = it,
                        isOutlined = isPreview,
                        onClick = {
                            if (isPreview) {
                                navigateToCameraPreview()
                            } else {
                                onMeetupAction(action, slugId)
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
