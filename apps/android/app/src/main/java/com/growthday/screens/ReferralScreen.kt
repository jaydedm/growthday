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
import com.growthday.views.referral.ReferralTabs

@Composable
fun ReferralScreen() {
    val navController = LocalAuthNavController.current
    val previousBackStackEntry = navController.previousBackStackEntry
    val previousRoute = previousBackStackEntry?.destination?.route

    Scaffold(
        topBar = {
            TopBar(
                titleResId = R.string.ambassador_program,
                onBackTap = { navController.popBackStack() }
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
            ReferralTabs()
        }
    }
}
