package com.growthday.screens

import androidx.compose.foundation.clickable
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
import com.growthday.models.state.EventDetailsState
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.Formatters.formatEventTime
import com.growthday.utils.HtmlTextComponent
import com.growthday.utils.addToCalendar

@Composable
fun EventDetailsContent(data: EventDetailsState.Data) {
    val context = LocalContext.current
    Column(
        modifier = Modifier.padding(horizontal = 24.dp, vertical = 16.dp)
    ) {
        EventTitleSection(data.eventTitle)

        EventTimeSection(
            eventTime = formatEventTime(
                context = context,
                startTime = data.eventStartTime,
                durationMinutes = data.eventDuration
            )
        ) {
            addToCalendar(
                context = context,
                title = data.eventTitle.orEmpty(),
                startTime = data.eventStartTime,
                duration = data.eventDuration,
                agenda = data.eventOverview
            )
        }

        HorizontalDivider(
            thickness = 1.dp,
            color = MaterialTheme.colorScheme.surfaceVariant,
            modifier = Modifier.padding(vertical = 24.dp)
        )

        OverviewSection(data.eventOverview)
    }
}


@Composable
private fun OverviewSection(eventOverview: String) {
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
            text = stringResource(R.string.overview),
            style = typography(TextVariant.Heading5),
            color = MaterialTheme.colorScheme.onBackground,
            modifier = Modifier.padding(start = 8.dp)
        )
    }
    HtmlTextComponent(
        html = eventOverview,
        textVariant = TextVariant.Body,
        showHyphen = true,
        modifier = Modifier.padding(top = 16.dp, start = 6.dp),
    )
}

@Composable
private fun EventTimeSection(eventTime: String, addToCalendar: () -> Unit) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = eventTime,
            style = typography(TextVariant.BodySmall),
            color = MaterialTheme.colorScheme.tertiary,
        )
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
private fun EventTitleSection(eventTitle: String?) {
    Text(
        text = eventTitle.orEmpty(),
        style = typography(TextVariant.Heading2),
        color = MaterialTheme.colorScheme.onBackground,
        modifier = Modifier
            .fillMaxWidth()
            .padding(bottom = 8.dp)
    )
}
