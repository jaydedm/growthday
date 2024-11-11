package com.growthday.navigation

import androidx.compose.runtime.remember
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.navigation.NavGraphBuilder
import androidx.navigation.NavHostController
import androidx.navigation.compose.composable
import androidx.navigation.navigation
import com.growthday.models.SearchJournalModel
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
            val parentEntry = remember {
                navController.getBackStackEntry(Screen.Journal.route)
            }
            val viewModel: SearchJournalModel = hiltViewModel(parentEntry)
            JournalScreen(viewModel)
        }
        composable(Screen.JournalCreate.route) {
            val parentEntry = remember {
                navController.getBackStackEntry(Screen.Journal.route)
            }
            val viewModel: SearchJournalModel = hiltViewModel(parentEntry)
            CreateJournal(
                viewModel = viewModel,
                navController = navController
            )
        }
        composable(
            route = "${Screen.JournalUpdate.route}/{journalId}",
            arguments = Screen.JournalUpdate.navArgs
        ) { backStackEntry ->
            val parentEntry = remember {
                navController.getBackStackEntry(Screen.Journal.route)
            }
            val viewModel: SearchJournalModel = hiltViewModel(parentEntry)
            val journalId = backStackEntry.arguments?.getString("journalId")
            journalId?.let {
                JournalUpdate(
                    viewModel = viewModel,
                    journalId = it,
                    navController = navController
                )
            }
        }
        composable(
            route = "${Screen.JournalDetail.route}/{journalId}",
            arguments = Screen.JournalDetail.navArgs
        ) { backStackEntry ->
            val journalId = backStackEntry.arguments?.getString("journalId")
            val parentEntry = remember {
                navController.getBackStackEntry(Screen.Journal.route)
            }
            val viewModel: SearchJournalModel = hiltViewModel(parentEntry)
            journalId?.let {
                JournalDetail(
                    viewModel = viewModel,
                    journalId = it,
                    navController = navController
                )
            }
        }
    }
}
