package com.growthday.growthday.views.feedback

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.PrimaryTabRow
import androidx.compose.material3.Tab
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import com.growthday.growthday.R

data class TabBarItem(val text: String)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun FeedbackTabs() {
    val getSupportString = stringResource(R.string.get_support)
    var selectedTab by remember { mutableStateOf(TabBarItem(text = getSupportString)) }

    val tabBarItems = listOf(
        TabBarItem(text = stringResource(R.string.get_support)),
        TabBarItem(text = stringResource(R.string.feedback)),
        TabBarItem(text = stringResource(R.string.report_issue))
    )

    Column(modifier = Modifier.padding(top = 8.dp)) {
        PrimaryTabRow(
            selectedTabIndex = tabBarItems.indexOf(selectedTab),
            tabs = {
                tabBarItems.forEachIndexed { index, item ->
                    Tab(
                        selected = selectedTab == item,
                        onClick = { selectedTab = item },
                        text = { Text(item.text) }
                    )
                }
            },
            divider = { HorizontalDivider(color = MaterialTheme.colorScheme.tertiary) },
            containerColor = MaterialTheme.colorScheme.background
        )
        when (selectedTab) {
            tabBarItems[0] -> SupportTab()
            tabBarItems[1] -> FeedbackTab()
            tabBarItems[2] -> ReportIssueTab()
        }
        Spacer(modifier = Modifier.weight(1f))
    }
}


@Preview(showBackground = true)
@Composable
fun FeedbackTabsPreview() {
    FeedbackTabs()
}
