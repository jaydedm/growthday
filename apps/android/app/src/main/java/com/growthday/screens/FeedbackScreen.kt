package com.growthday.screens

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import com.growthday.R
import com.growthday.navigation.LocalAuthNavController
import com.growthday.views.TopBar
import com.growthday.views.feedback.FeedbackTabs


@Composable
fun FeedbackScreen() {
    val navController = LocalAuthNavController.current

    Scaffold(
        topBar = {
            TopBar(
                titleResId = R.string.feedback,
                onBackTap = {
                    navController.popBackStack()
                }
            )
        }
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(
                    top = innerPadding.calculateTopPadding(),
                )
        ) {
            FeedbackTabs()
        }
    }
}
