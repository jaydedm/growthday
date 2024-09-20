package com.growthday.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.itemsIndexed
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
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.Entity
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.Formatters.formatMeetupTime

@Composable
fun MeetupTabScreen(
    exploreMeetupList: List<Entity>,
    goingMeetupList: List<Entity>,
    hostingMeetupList: List<Entity>,
    scrollState: LazyListState,
    topBarVisible: Boolean,
    getNextBatch: () -> Unit,
    navigateToMeetupDetail: (String) -> Unit,
) {
    val meetupTabs = listOf("Explore", "Going", "Hosting")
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
            itemsIndexed(listItems) { index, item ->
                MeetupItem(
                    item = item,
                    navigateToMeetupDetails = navigateToMeetupDetail
                ).apply {
                    if (index == listItems.size - 5) {
                        getNextBatch()
                    }
                }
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
    item: Entity,
    navigateToMeetupDetails: (String) -> Unit,
) {
    Column(
        modifier = Modifier
            .padding(top = 16.dp, start = 24.dp, end = 24.dp)
            .fillMaxWidth()
            .clickable { navigateToMeetupDetails(item.slugId) }
    ) {
        Text(
            text = formatMeetupTime(item.startTime, item.duration),
            style = typography(textVariant = TextVariant.BodySmall),
        )
        Text(
            text = item.title,
            style = typography(textVariant = TextVariant.Heading4),
            modifier = Modifier.padding(vertical = 4.dp),
        )
        Text(
            text = "16 Going",
            style = typography(textVariant = TextVariant.Caption),
        )
        Spacer(modifier = Modifier.height(16.dp))
        HorizontalDivider(
            thickness = 1.dp,
            color = MaterialTheme.colorScheme.surface
        )
    }
}
