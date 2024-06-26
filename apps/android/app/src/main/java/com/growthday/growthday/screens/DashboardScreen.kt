package com.growthday.growthday.screens

import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.growthday.growthday.LocalAuthSession
import com.growthday.growthday.R
import com.growthday.growthday.models.AuthSessionModel
import com.growthday.growthday.models.DashboardScreenModel
import com.growthday.growthday.utils.Identifiers
import com.growthday.growthday.views.player.DailyFirePlayer

@Composable
fun DashboardScreen() {
    val dashboardModel: DashboardScreenModel = viewModel()
    val dailyFire by dashboardModel.dailyFire.observeAsState(null)
    Box(
        modifier = Modifier
            .fillMaxSize()
            .testTag(Identifiers.Screens.Dashboard.title),
        contentAlignment = Alignment.Center
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(16.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            dailyFire?.let { DailyFirePlayer(dailyFire = it) }
        }
    }
}
