package com.growthday.screens.settings

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.growthday.R
import com.growthday.navigation.LocalAuthNavController
import com.growthday.views.TopBar

@Composable
fun PrivacyProtectScreen() {
    val navController = LocalAuthNavController.current
    Scaffold(
        topBar = {
            TopBar(
                onBackTap = { navController.popBackStack() },
                titleResId = R.string.privacy_how_we_protect,
            )
        }
    ) { innerPadding ->
        val bullet = "\u2022"
        val messages = listOf(
            stringResource(R.string.privacy_message_one),
            stringResource(R.string.privacy_message_two),
            stringResource(R.string.privacy_message_three)
        )

        Column(
            Modifier
                .fillMaxSize()
                .padding(top = innerPadding.calculateTopPadding() + 24.dp)
                .padding(horizontal = 24.dp)
                .background(MaterialTheme.colorScheme.background)
        ) {
            messages.forEach { message ->
                Text(
                    "$bullet  $message",
                    modifier = Modifier.padding(bottom = 16.dp)
                )
            }
        }
    }
}
