package com.growthday.screens

import ToolBar
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.ListItem
import androidx.compose.material3.ListItemDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.growthday.R
import com.growthday.models.DevToolCategory
import com.growthday.models.DevToolOption
import com.growthday.models.LocalDeveloperOptionsProvider
import com.growthday.navigation.LocalAuthNavController
import com.growthday.navigation.Screen
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.EnvironmentPicker

@Composable
fun DeveloperOptionsScreen() {
    val navController = LocalAuthNavController.current
    val optionCategories = listOf(
        checklistCategory(),
        challengeCategory()
    )

    Scaffold(
        modifier = Modifier.fillMaxSize(),
        topBar = {
            ToolBar(
                title = stringResource(R.string.developer_options),
                isVisible = true,
                onBackClick = { navController.popBackStack() }
            )
        }
    ) { innerPadding ->
        Spacer(Modifier.padding(16.dp))

        LazyColumn(
            modifier = Modifier.padding(innerPadding)
        ) {
            item {
                EnvironmentPicker()
            }

            item {
                DeepLinkTesterButton()
            }

            optionCategories.forEach { optionCategory ->
                item {
                    CategoryHeader(category = optionCategory)
                }

                items(optionCategory.options.size) { index ->
                    CategoryOption(option = optionCategory.options[index])
                }
            }
        }
    }
}

@Composable
private fun CategoryHeader(category: DevToolCategory) {
    Column(modifier = Modifier.padding(16.dp)) {
        Text(
            text = category.title,
            style = typography(TextVariant.Heading3),
            modifier = Modifier
                .fillMaxWidth()
                .padding(bottom = 12.dp)
        )
        HorizontalDivider()
    }
}

@Composable
private fun CategoryOption(option: DevToolOption) {
    val isEnabled by option.isEnabled.collectAsState()
    ListItem(
        colors = ListItemDefaults.colors(
            containerColor = MaterialTheme.colorScheme.background,
        ),
        headlineContent = {
            Text(
                text = option.title,
                modifier = Modifier
                    .padding(16.dp)
            )
        },
        trailingContent = {
            Switch(
                checked = isEnabled,
                colors = SwitchDefaults.colors().copy(
                    checkedTrackColor = MaterialTheme.colorScheme.primary.copy(alpha = 0.8f),
                    uncheckedTrackColor = MaterialTheme.colorScheme.surface
                ),
                onCheckedChange = {
                    option.onToggle()
                }
            )
        }
    )
}

@Composable
private fun DeepLinkTesterButton() {
    val navController = LocalAuthNavController.current
    ListItem(
        colors = ListItemDefaults.colors(
            containerColor = MaterialTheme.colorScheme.background,
        ),
        headlineContent = {
            Text(
                text = stringResource(R.string.deep_link_tester),
                modifier = Modifier
                    .padding(16.dp)
            )
        },
        trailingContent = {
            Icon(
                imageVector = Icons.AutoMirrored.Default.ArrowForward,
                contentDescription = null,
                modifier = Modifier
                    .padding(16.dp)
            )
        },
        modifier = Modifier.clickable {
            navController.navigate(Screen.DeepLinkTester.route)
        }
    )
}


@Composable
fun checklistCategory(): DevToolCategory {
    val developerOptionsModel = LocalDeveloperOptionsProvider.current

    val options = listOf(
        DevToolOption(
            title = stringResource(R.string.enable_access_to_future_checklists),
            onToggle = {
                developerOptionsModel.toggleChecklistFutureDates()
            },
            isEnabled = developerOptionsModel.checklistFutureDatesEnabled
        )
    )

    return DevToolCategory(
        title = stringResource(R.string.checklists),
        options = options
    )
}

@Composable
fun challengeCategory(): DevToolCategory {
    val developerOptionsModel = LocalDeveloperOptionsProvider.current
    val options = listOf(
        DevToolOption(
            title = stringResource(R.string.enable_completing_future_challenge_days),
            onToggle = {
                developerOptionsModel.toggleChallengeCompleteFutureDays()
            },
            isEnabled = developerOptionsModel.challengeCompleteFutureDaysEnabled
        )
    )

    return DevToolCategory(
        title = stringResource(R.string.challenge_label),
        options = options
    )
}
