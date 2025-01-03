package com.growthday.services.analytics

import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.navigation.NavHostController
import androidx.navigation.compose.currentBackStackEntryAsState
import com.growthday.navigation.Screen

@Composable
fun TrackScreenEvents(navController: NavHostController) {
    val currentBackStackEntry by navController.currentBackStackEntryAsState()
    var screenEventName by rememberSaveable { mutableStateOf<String?>(null) }

    LaunchedEffect(currentBackStackEntry?.destination?.route) {
        currentBackStackEntry?.destination?.route?.let { route ->
            Screen.getReadableName(route)?.let { readableName ->
                if (screenEventName != readableName) {
                    screenEventName = readableName
                    AnalyticsService.screen(readableName)
                }
            }
        }
    }
}
