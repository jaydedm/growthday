package com.growthday.growthday.screens

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.growthday.growthday.LocalAuthSession
import com.growthday.growthday.R
import com.growthday.growthday.models.AuthSessionModel
import com.growthday.growthday.utils.Identifiers

@Composable
fun DashboardScreen() {
    val authSessionModel: AuthSessionModel = LocalAuthSession.current
    val userId = authSessionModel.userId.observeAsState()
    Box(
        modifier = Modifier
            .fillMaxSize()
            .testTag(Identifiers.Screens.Dashboard.title),
        contentAlignment = Alignment.Center
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(
                modifier = Modifier.padding(all = 16.dp),
                text = stringResource(R.string.home_label)
            )
            if (userId.value != null) {
                Text(
                    modifier = Modifier.padding(all = 16.dp),
                    text = userId.value!!
                )
            }
        }
    }
}
