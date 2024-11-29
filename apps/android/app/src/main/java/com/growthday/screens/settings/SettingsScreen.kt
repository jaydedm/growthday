package com.growthday.screens.settings

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.growthday.R
import com.growthday.models.ProfileSettingsViewModel
import com.growthday.models.state.ProfileSettingsState
import com.growthday.navigation.LocalAuthNavController
import com.growthday.views.AccountInfoView
import com.growthday.views.TopBar
import com.growthday.views.feedback.FeedbackSettingView

@Composable
fun SettingsScreen(
    viewModel: ProfileSettingsViewModel = hiltViewModel()
) {
    val state by viewModel.state.collectAsState()

    LaunchedEffect(Unit) {
        viewModel.fetchUserProfile()
    }

    when (state) {
        is ProfileSettingsState.Data -> {
            val data = state as ProfileSettingsState.Data
            SettingsScreenContent(
                avatar = data.avatar,
                username = data.username
            )
        }

        ProfileSettingsState.Initial.Error -> {
            // todo: show error state
        }

        ProfileSettingsState.Initial.Loading -> {
            Box(
                modifier = Modifier.fillMaxSize(),
                contentAlignment = Alignment.Center
            ) {
                CircularProgressIndicator()
            }
        }
    }
}

@Composable
fun SettingsScreenContent(avatar: String?, username: String?) {
    val scrollState = rememberScrollState()
    val navController = LocalAuthNavController.current

    Scaffold(
        topBar = {
            TopBar(
                titleResId = R.string.settings,
                onBackTap = {
                    navController.popBackStack()
                }
            )
        }
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(top = innerPadding.calculateTopPadding())
                .verticalScroll(scrollState)
        ) {
            AccountInfoView(avatar, username)

            HorizontalDivider(
                thickness = 12.dp,
                color = MaterialTheme.colorScheme.surfaceContainerLow,
                modifier = Modifier.padding(bottom = 20.dp)
            )

            FeedbackSettingView()
        }
    }
}
