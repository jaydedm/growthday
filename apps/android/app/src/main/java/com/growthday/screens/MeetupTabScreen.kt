package com.growthday.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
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
import com.growthday.models.MeetupDetails
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.meetup.MeetupItem

@Composable
fun MeetupTabScreen(
    exploreMeetupList: List<MeetupDetails>,
    goingMeetupList: List<MeetupDetails>,
    hostingMeetupList: List<MeetupDetails>,
    scrollState: LazyListState,
    topBarVisible: Boolean,
    navigateToMeetupDetail: (String) -> Unit,
    onCreateRSVP: (Meetup) -> Unit,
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
                    navigateToMeetupDetails = navigateToMeetupDetail,
                    onCreateRSVP = onCreateRSVP
                )
                HorizontalDivider(
                    thickness = 1.dp,
                    color = MaterialTheme.colorScheme.surface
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
