package com.growthday.navigation

import androidx.navigation.NavDestination
import com.datadog.android.rum.tracking.ComponentPredicate

class DestinationPredicate : ComponentPredicate<NavDestination> {
    override fun accept(destination: NavDestination): Boolean {
        val route = destination.route ?: return false
        return Screen.getReadableName(route) != null
    }

    override fun getViewName(destination: NavDestination): String {
        val route = destination.route ?: return "unknown"
        return Screen.getReadableName(route) ?: "unknown"
    }
}
