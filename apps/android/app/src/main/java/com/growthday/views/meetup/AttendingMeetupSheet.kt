package com.growthday.views.meetup

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.AccessTime
import androidx.compose.material.icons.outlined.Event
import androidx.compose.material.icons.outlined.Share
import androidx.compose.material3.Button
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.amplifyframework.core.model.temporal.Temporal
import com.growthday.R
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.Formatters.formatMeetupTime
import com.growthday.utils.addToCalendar

@Composable
fun AttendingMeetupSheet(
    meetupTitle: String,
    meetupShareUrl: String?,
    meetupStartTime: Temporal.DateTime?,
    meetupDuration: Double?,
    meetupAgenda: String,
    onClose: () -> Unit,
) {
    val context = LocalContext.current
    Column(
        modifier = Modifier
            .fillMaxHeight(0.7f)
            .fillMaxWidth()
            .padding(16.dp),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Image(
            painter = painterResource(id = R.drawable.checklist_celebration),
            contentDescription = "celebration image",
            modifier = Modifier.size(166.dp)
        )

        Spacer(modifier = Modifier.height(16.dp))

        Text(
            text = stringResource(R.string.you_are_attending),
            style = typography(textVariant = TextVariant.Heading2).copy(fontWeight = FontWeight.W500)
        )

        Text(
            text = meetupTitle,
            style = typography(textVariant = TextVariant.Heading2),
        )

        Spacer(modifier = Modifier.height(24.dp))

        Row(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Icon(
                imageVector = Icons.Outlined.AccessTime,
                contentDescription = "calendar icon"
            )
            Text(
                text = formatMeetupTime(context, meetupStartTime, meetupDuration),
                style = typography(textVariant = TextVariant.Button)
            )
        }

        Spacer(modifier = Modifier.height(24.dp))

        Button(
            onClick = {
                addToCalendar(
                    context = context,
                    title = meetupTitle,
                    startTime = meetupStartTime,
                    duration = meetupDuration,
                    agenda = meetupAgenda
                )
                onClose()
            },
            modifier = Modifier
                .fillMaxWidth(0.8f)
                .height(44.dp)
        ) {
            Icon(
                imageVector = Icons.Outlined.Event,
                contentDescription = "add to calendar icon"
            )
            Spacer(modifier = Modifier.width(8.dp))
            Text(stringResource(R.string.add_to_calendar))
        }

        Spacer(modifier = Modifier.height(16.dp))

        meetupShareUrl?.let {
            OutlinedButton(
                onClick = { shareMeetup(context, it, meetupTitle) },
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.primary),
                modifier = Modifier
                    .fillMaxWidth(0.8f)
                    .height(44.dp)
            ) {
                Icon(
                    imageVector = Icons.Outlined.Share,
                    contentDescription = "invite friends"
                )
                Spacer(modifier = Modifier.width(8.dp))
                Text(stringResource(R.string.invite_more_friends))
            }
        }

        Spacer(modifier = Modifier.weight(1f))
    }
}
