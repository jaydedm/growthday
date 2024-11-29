package com.growthday.navigation

import androidx.navigation.NavGraphBuilder
import androidx.navigation.NavHostController
import androidx.navigation.compose.composable
import androidx.navigation.navigation
import com.growthday.ui.screens.JournalScreen
import com.growthday.views.journal.CreateJournal
import com.growthday.views.journal.JournalDetail
import com.growthday.views.journal.JournalUpdate

fun NavGraphBuilder.journalGraph(navController: NavHostController) {
    navigation(
        startDestination = Screen.JournalList.route,
        route = Screen.Journal.route
    ) {
        composable(Screen.JournalList.route) {
            JournalScreen()
        }
        composable(
            route = Screen.JournalCreate.routeTemplate,
            arguments = Screen.JournalCreate.navArgs
        ) { backStackEntry ->
            val isPromptSelected = backStackEntry.arguments?.getBoolean("isPromptSelected") ?: true
            CreateJournal(
                onBackNav = {
                    navController.popBackStack()
                },
                onJournalCreated = {
                    navController.popBackStack()
                },
                isPromptSelected = isPromptSelected,
            )
        }
        composable(
            route = "${Screen.JournalUpdate.route}/{journalId}",
            arguments = Screen.JournalUpdate.navArgs
        ) { backStackEntry ->
            val journalId = backStackEntry.arguments?.getString("journalId")
            journalId?.let {
                JournalUpdate(
                    journalId = it,
                    onBackPress = {
                        navController.popBackStack()
                    },
                    onChangesSubmitted = {
                        navController.navigate(Screen.JournalList.route)
                    },
                    onChangesAbandoned = {
                        navController.popBackStack()
                    }
                )
            }
        }
        composable(
            route = "${Screen.JournalDetail.route}/{journalId}",
            arguments = Screen.JournalDetail.navArgs
        ) { backStackEntry ->
            val journalId = backStackEntry.arguments?.getString("journalId")
            journalId?.let {
                JournalDetail(
                    journalId = it,
                    navController = navController
                )
            }
        }
    }
}
