package com.growthday.screens

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.MeetupLiveState
import com.growthday.R
import com.growthday.models.state.MeetupDetailsState
import com.growthday.styles.DayBreak
import com.growthday.styles.Error400
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.CustomHtmlTextComponent
import com.growthday.utils.Formatters.formatEventTime
import com.growthday.utils.addToCalendar
import com.growthday.utils.isToday
import com.growthday.views.ProfileImageComponent
import com.growthday.views.meetup.MeetupLiveComponent

@Composable
fun MeetupDetailsContent(data: MeetupDetailsState.Data) {
    val context = LocalContext.current
    Column(
        modifier = Modifier.padding(horizontal = 24.dp, vertical = 16.dp)
    ) {
        MeetupTitleSection(data.meetupTitle)

        MeetupTimeSection(
            meetupTime = formatEventTime(data.meetupStartTime, data.meetupDuration),
            meetupLiveState = data.meetupLiveState,
            meetupStartTime = data.meetupStartTime,
            addToCalendar = {
                addToCalendar(
                    context = context,
                    title = data.meetupTitle.orEmpty(),
                    startTime = data.meetupStartTime,
                    duration = data.meetupDuration,
                    agenda = data.meetupAgenda
                )
            }
        )

        HorizontalDivider(
            thickness = 1.dp,
            color = MaterialTheme.colorScheme.surfaceVariant,
            modifier = Modifier.padding(vertical = 24.dp)
        )

        HostSection(data.hostAvatar, data.hostName, data.rsvpState.count)

        HorizontalDivider(
            thickness = 1.dp,
            color = MaterialTheme.colorScheme.surfaceVariant,
            modifier = Modifier.padding(vertical = 24.dp)
        )

        AgendaSection(data.meetupAgenda)
    }
}


@Composable
private fun AgendaSection(meetupDescription: String) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Icon(
            painter = painterResource(id = R.drawable.ic_agenda),
            contentDescription = "agenda icon",
            modifier = Modifier.size(20.dp)
        )
        Text(
            text = stringResource(R.string.agenda),
            style = typography(TextVariant.Heading5),
            color = MaterialTheme.colorScheme.onBackground,
            modifier = Modifier.padding(start = 8.dp)
        )
    }
    CustomHtmlTextComponent(
        modifier = Modifier.padding(top = 16.dp, start = 6.dp),
        html = meetupDescription,
        textVariant = TextVariant.Body,
    )
}

@Composable
private fun HostSection(
    hostAvatar: String,
    hostName: String,
    rsvpCount: Int,
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 8.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(
                modifier = Modifier.weight(1f),
                verticalAlignment = Alignment.CenterVertically
            ) {
                ProfileImageComponent(url = hostAvatar, dimension = 40)
                Column(modifier = Modifier.padding(start = 8.dp)) {
                    Text(
                        text = stringResource(R.string.hosted_by),
                        style = typography(textVariant = TextVariant.Caption),
                        color = MaterialTheme.colorScheme.onBackground,
                    )

                    Text(
                        text = hostName,
                        style = typography(textVariant = TextVariant.SubHeading2),
                        modifier = Modifier.padding(top = 2.dp),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
            }

            if (rsvpCount > 0) {
                Text(
                    text = "$rsvpCount RSVP",
                    style = typography(textVariant = TextVariant.Body),
                    color = MaterialTheme.colorScheme.tertiary,
                    modifier = Modifier.padding(start = 8.dp)
                )
            }
        }
    }
}

@Composable
private fun MeetupTimeSection(
    meetupTime: String,
    meetupLiveState: MeetupLiveState?,
    meetupStartTime: Temporal.DateTime?,
    addToCalendar: () -> Unit
) {
    val dateColor = when {
        meetupLiveState == MeetupLiveState.LIVE -> Error400
        isToday(meetupStartTime) -> DayBreak
        else -> MaterialTheme.colorScheme.onBackground
    }
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            if (meetupLiveState == MeetupLiveState.LIVE) {
                MeetupLiveComponent()
                Spacer(modifier = Modifier.width(8.dp))
            }
            Text(
                text = meetupTime,
                style = typography(TextVariant.BodySmall),
                color = dateColor
            )
        }
        Icon(
            painter = painterResource(id = R.drawable.ic_calendar),
            contentDescription = "calendar icon",
            modifier = Modifier
                .size(24.dp)
                .clickable {
                    addToCalendar()
                }
        )
    }
}

@Composable
private fun MeetupTitleSection(meetupTitle: String?) {
    Text(
        text = meetupTitle.orEmpty(),
        style = typography(TextVariant.Heading2),
        color = MaterialTheme.colorScheme.onBackground,
        modifier = Modifier
            .fillMaxWidth()
            .padding(bottom = 8.dp)
    )
}
