package com.growthday.views.meetup

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.Orientation
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.wrapContentHeight
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.ExperimentalMaterialApi
import androidx.compose.material.FractionalThreshold
import androidx.compose.material.rememberSwipeableState
import androidx.compose.material.swipeable
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.Meetup
import com.amplifyframework.datastore.generated.model.MeetupLiveState
import com.growthday.R
import com.growthday.extensions.getDateColor
import com.growthday.extensions.getDisplayName
import com.growthday.extensions.getOwner
import com.growthday.extensions.getProfileImage
import com.growthday.models.MeetupDetails
import com.growthday.styles.Error400
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.Formatters.formatMeetupTime
import com.growthday.views.CoverComponent
import com.growthday.views.ProfileImageComponent

@OptIn(ExperimentalMaterialApi::class)
@Composable
fun MeetupItem(
    item: MeetupDetails,
    navigateToMeetupDetails: (String) -> Unit,
    onCreateRSVP: (Meetup) -> Unit,
) {
    if (!item.hasRsvp && item.meetup.getOwner() != item.userProfile?.owner) {
        val swipeableState = rememberSwipeableState(initialValue = 0f)
        Box(
            modifier = Modifier
                .height(IntrinsicSize.Min)
                .fillMaxWidth()
        ) {
            if (swipeableState.offset.value <= -swipeableState.offset.value / 2) {
                Text(
                    text = stringResource(R.string.rsvp),
                    color = MaterialTheme.colorScheme.onPrimary,
                    textAlign = TextAlign.Center,
                    style = typography(textVariant = TextVariant.Heading6),
                    modifier = Modifier
                        .fillMaxHeight()
                        .width(maxOf(0.dp, -swipeableState.offset.value.dp))
                        .background(color = MaterialTheme.colorScheme.primary)
                        .align(Alignment.CenterEnd)
                        .clickable {
                            onCreateRSVP(item.meetup)
                        }
                        .wrapContentHeight(Alignment.CenterVertically)
                )
            }

            Box(
                modifier = Modifier
                    .offset(x = swipeableState.offset.value.dp)
                    .swipeable(
                        state = swipeableState,
                        anchors = mapOf(0f to 0f, SWIPE_SIZE to SWIPE_SIZE),
                        thresholds = { _, _ ->
                            FractionalThreshold(0.5f)
                        },
                        orientation = Orientation.Horizontal
                    )
                    .fillMaxWidth()
            ) {
                MeetupItemContent(item = item, navigateToMeetupDetails = navigateToMeetupDetails)
            }
        }
    } else {
        MeetupItemContent(item = item, navigateToMeetupDetails = navigateToMeetupDetails)
    }
}

@Composable
private fun MeetupItemContent(
    item: MeetupDetails,
    navigateToMeetupDetails: (String) -> Unit,
) {
    val context = LocalContext.current
    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier
            .padding(16.dp)
            .fillMaxWidth()
            .clickable { navigateToMeetupDetails(item.meetup.slugId) }
    ) {
        Column(modifier = Modifier.weight(1f)) {
            Row(
                verticalAlignment = Alignment.CenterVertically
            ) {
                if (item.meetup.liveState == MeetupLiveState.LIVE) {
                    Box(
                        modifier = Modifier
                            .background(
                                color = Error400,
                                shape = RoundedCornerShape(2.dp)
                            )
                            .padding(horizontal = 6.dp, vertical = 2.dp)
                    ) {
                        Text(
                            text = stringResource(R.string.live),
                            color = MaterialTheme.colorScheme.onPrimary,
                            style = typography(textVariant = TextVariant.Caption)
                        )
                    }
                    Spacer(modifier = Modifier.width(8.dp))
                }

                Text(
                    text = formatMeetupTime(context, item.meetup.startTime, item.meetup.duration),
                    style = typography(textVariant = TextVariant.Caption),
                    color = item.meetup.getDateColor() ?: MaterialTheme.colorScheme.onBackground
                )
            }

            Text(
                text = item.meetup.title.orEmpty(),
                style = typography(textVariant = TextVariant.Heading4),
                modifier = Modifier.padding(vertical = 8.dp)
            )

            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(
                    modifier = Modifier.weight(1f),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    ProfileImageComponent(
                        url = item.meetup.getProfileImage(),
                        dimension = 24
                    )
                    Text(
                        text = item.meetup.getDisplayName().orEmpty(),
                        style = typography(textVariant = TextVariant.Caption),
                        modifier = Modifier.padding(start = 8.dp),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }

                item.meetup.rsvpCount?.let {
                    Text(
                        text = stringResource(R.string.rsvp_going, it),
                        style = typography(textVariant = TextVariant.Caption),
                        modifier = Modifier.padding(start = 8.dp)
                    )
                }
            }
        }

        Spacer(modifier = Modifier.width(16.dp))

        CoverComponent(
            url = item.meetup.thumbnail?.url.orEmpty(),
            size = 104.dp,
            isFullSize = false,
            hasRadius = true
        )
    }
}

private const val SWIPE_SIZE = -86f
