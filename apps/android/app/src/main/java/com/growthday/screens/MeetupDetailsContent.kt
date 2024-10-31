package com.growthday.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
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
import androidx.compose.ui.unit.dp
import com.growthday.R
import com.growthday.models.state.MeetupDetailsState
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.Formatters.formatMeetupTime
import com.growthday.utils.HtmlTextComponent
import com.growthday.views.ProfileImageComponent

@Composable
fun MeetupDetailsContent(data: MeetupDetailsState.Data) {
    val context = LocalContext.current
    Column(
        modifier = Modifier.padding(horizontal = 24.dp, vertical = 16.dp)
    ) {
        MeetupTitleSection(data.meetupTitle)

        MeetupTimeSection(
            formatMeetupTime(context, data.meetupStartTime, data.meetupDuration)
        )

        HorizontalDivider(
            thickness = 1.dp,
            color = MaterialTheme.colorScheme.surfaceVariant,
            modifier = Modifier.padding(vertical = 24.dp)
        )

        HostSection(data.hostAvatar, data.hostName, data.rsvpState.meetupRSVPCount)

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
    HtmlTextComponent(
        html = meetupDescription,
        textVariant = TextVariant.Body,
        showHyphen = true,
        modifier = Modifier.padding(top = 16.dp, start = 6.dp),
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
            verticalAlignment = Alignment.CenterVertically
        ) {
            ProfileImageComponent(url = hostAvatar, dimension = 40)
            Column(modifier = Modifier.padding(start = 8.dp)) {
                Text(
                    text = stringResource(R.string.hosted_by),
                    style = typography(textVariant = TextVariant.Caption),
                    color = MaterialTheme.colorScheme.tertiary,
                )

                Text(
                    text = hostName,
                    style = typography(textVariant = TextVariant.SubHeading2),
                    modifier = Modifier.padding(top = 2.dp)
                )
            }
        }
        if (rsvpCount > 0) {
            Text(
                text = "$rsvpCount RSVP",
                style = typography(textVariant = TextVariant.Body),
                color = MaterialTheme.colorScheme.tertiary
            )
        }
    }
}

@Composable
private fun MeetupTimeSection(meetupTime: String) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = meetupTime,
            style = typography(TextVariant.BodySmall),
            color = MaterialTheme.colorScheme.tertiary,
        )
        Icon(
            painter = painterResource(id = R.drawable.ic_calendar),
            contentDescription = "calendar icon",
            modifier = Modifier.size(24.dp)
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
