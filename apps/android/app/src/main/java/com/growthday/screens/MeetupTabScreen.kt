package com.growthday.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.TabRow
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.Meetup
import com.growthday.R
import com.growthday.models.getDateColor
import com.growthday.models.getDisplayName
import com.growthday.models.getProfileImage
import com.growthday.models.rsvpCount
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.Formatters.formatMeetupTime
import com.growthday.views.CoverComponent
import com.growthday.views.ProfileImageComponent

@Composable
fun MeetupTabScreen(
    exploreMeetupList: List<Meetup>,
    goingMeetupList: List<Meetup>,
    hostingMeetupList: List<Meetup>,
    scrollState: LazyListState,
    topBarVisible: Boolean,
    navigateToMeetupDetail: (String) -> Unit,
) {
    val meetupTabs = listOf(
        stringResource(R.string.explore),
        stringResource(R.string.going),
        stringResource(R.string.hosting)
    )
    var selectedMeetupTab by remember { mutableIntStateOf(0) }

    if (topBarVisible) {
        Box(
            modifier = Modifier
                .background(MaterialTheme.colorScheme.onPrimary)
                .padding(12.dp)
        ) {
            TabRow(
                selectedTabIndex = selectedMeetupTab,
                containerColor = Color.Transparent,
                contentColor = Color.Transparent,
                indicator = {},
                divider = {},
                modifier = Modifier.height(46.dp)
            ) {
                meetupTabs.forEachIndexed { index, title ->
                    CustomTab(
                        text = title,
                        isSelected = selectedMeetupTab == index,
                        onClick = { selectedMeetupTab = index }
                    )
                }
            }
        }
    }

    val listItems = when (selectedMeetupTab) {
        0 -> exploreMeetupList
        1 -> goingMeetupList
        2 -> hostingMeetupList
        else -> emptyList()
    }

    if (listItems.isEmpty()) {
        EmptyScreenState()
    } else {
        LazyColumn(state = scrollState) {
            items(listItems) { item ->
                MeetupItem(
                    item = item,
                    navigateToMeetupDetails = navigateToMeetupDetail
                )
            }
        }
    }
}

@Composable
private fun CustomTab(
    text: String,
    isSelected: Boolean,
    onClick: () -> Unit,
) {
    val selectedColor = MaterialTheme.colorScheme.surfaceVariant
    val unselectedColor = MaterialTheme.colorScheme.onBackground.copy(alpha = 0.9f)
    Box(
        modifier = Modifier
            .padding(horizontal = 4.dp)
            .height(50.dp)
            .background(
                color = if (isSelected) unselectedColor else selectedColor,
                shape = RoundedCornerShape(8.dp)
            )
            .clickable(onClick = onClick),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = text,
            style = typography(textVariant = TextVariant.SubHeading2),
            color = if (isSelected) selectedColor else unselectedColor
        )
    }
}

@Composable
private fun EmptyScreenState() {
    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier.fillMaxSize()
    ) {
        Text("No items available")
    }
}

@Composable
private fun MeetupItem(
    item: Meetup,
    navigateToMeetupDetails: (String) -> Unit,
) {
    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier
            .padding(16.dp)
            .fillMaxWidth()
            .clickable { navigateToMeetupDetails(item.slugId) }
    ) {
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = formatMeetupTime(item.startTime, item.duration),
                style = typography(textVariant = TextVariant.Caption),
                color = item.getDateColor() ?: MaterialTheme.colorScheme.onBackground
            )

            Text(
                text = item.title.orEmpty(),
                style = typography(textVariant = TextVariant.Heading4),
                modifier = Modifier.padding(vertical = 8.dp)
            )

            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    ProfileImageComponent(
                        profilePath = item.getProfileImage(),
                        dimension = 24
                    )
                    Text(
                        text = item.getDisplayName().orEmpty(),
                        style = typography(textVariant = TextVariant.Caption),
                        modifier = Modifier.padding(start = 8.dp),
                    )
                }
                Spacer(modifier = Modifier.weight(1f))
                Text(
                    text = stringResource(R.string.rsvp_going, item.rsvpCount() ?: 0),
                    style = typography(textVariant = TextVariant.Caption),
                )
            }
        }

        Spacer(modifier = Modifier.width(16.dp))

        CoverComponent(
            url = item.thumbnail?.url.orEmpty(),
            isS3Path = false,
            size = 104.dp,
            isFullSize = false,
            hasRadius = true
        )
    }
    HorizontalDivider(
        thickness = 1.dp,
        color = MaterialTheme.colorScheme.surface
    )
}
