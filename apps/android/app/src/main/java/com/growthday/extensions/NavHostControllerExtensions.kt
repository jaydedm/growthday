package com.growthday.extensions

import android.net.Uri
import androidx.navigation.NavHostController

fun NavHostController.handleNavigation(route: String) {
    if (currentDestination?.route != route) {
        try {
            navigate(route) {
                launchSingleTop = true
                restoreState = true
            }
        } catch (e: Exception) {
            println(e.message)
        }
    }
}

fun NavHostController.handleNavigation(deeplink: Uri) {
    currentDestination?.route?.let { currentRoute ->
        deeplink.path?.let { path ->
            if (currentDestination?.route != path) {
                try {
                    navigate(path) {
                        launchSingleTop = true
                        restoreState = true
                    }
                } catch (e: Exception) {
                    println(e.message)
                }
            }
        }
    }
}

fun NavHostController.handleDeeplinkPath(route: String) {
    if (currentDestination?.route != route) {
        navigate(route) {
            launchSingleTop = true
            restoreState = true
        }
    }
}
