package com.growthday.views.meetup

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
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ChevronLeft
import androidx.compose.material.icons.filled.MoreHoriz
import androidx.compose.material.icons.outlined.Check
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.MeetupLiveState
import com.growthday.R
import com.growthday.models.state.MeetupDetailsState
import com.growthday.styles.DayBreak
import com.growthday.styles.Success
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.CoverComponent

@Composable
fun MeetupDetailsTopBar(
    data: MeetupDetailsState.Data,
    navigateBack: () -> Unit,
    showMeetupOptions: () -> Unit,
) {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .size(200.dp)
    ) {
        CoverComponent(url = data.meetupCover, isS3Path = false)
        Column(modifier = Modifier.statusBarsPadding()) {
            Row(modifier = Modifier.padding(16.dp)) {
                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier
                        .size(28.dp)
                        .clip(CircleShape)
                        .background(
                            color = MaterialTheme.colorScheme.onPrimary,
                            shape = CircleShape
                        )
                        .clickable { navigateBack() }
                ) {
                    Icon(
                        imageVector = Icons.Default.ChevronLeft,
                        contentDescription = "back button",
                        modifier = Modifier.size(20.dp),
                        tint = MaterialTheme.colorScheme.onBackground
                    )
                }

                Spacer(modifier = Modifier.weight(1f))

                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier
                        .size(28.dp)
                        .clip(CircleShape)
                        .background(
                            color = MaterialTheme.colorScheme.onPrimary,
                            shape = CircleShape
                        )
                        .clickable { showMeetupOptions() }
                ) {
                    Icon(
                        imageVector = Icons.Default.MoreHoriz,
                        contentDescription = "more options",
                        modifier = Modifier.size(20.dp),
                        tint = MaterialTheme.colorScheme.onBackground
                    )
                }
            }
        }

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .align(Alignment.BottomCenter)
        ) {
            Box(modifier = Modifier.padding(16.dp)) {
                when {
                    data.isHost -> {
                        MeetupPresenceView(
                            text = stringResource(R.string.host),
                            icon = Icons.Outlined.Person,
                            bgColor = DayBreak
                        )
                    }

                    data.rsvpState.hasRSVP == true -> {
                        MeetupPresenceView(
                            text = stringResource(R.string.going),
                            icon = Icons.Outlined.Check,
                            bgColor = Success
                        )
                    }
                }
            }

            if (data.meetupLiveState == MeetupLiveState.CANCELED || data.meetupLiveState == MeetupLiveState.ENDED) {
                Row(
                    horizontalArrangement = Arrangement.Center,
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(MaterialTheme.colorScheme.tertiary)
                        .padding(8.dp)
                ) {
                    Text(
                        text = stringResource(R.string.meetup_has_ended),
                        fontStyle = FontStyle.Italic,
                        style = typography(textVariant = TextVariant.SubHeading2),
                        color = MaterialTheme.colorScheme.onSecondary
                    )
                }
            }
        }
    }
}
