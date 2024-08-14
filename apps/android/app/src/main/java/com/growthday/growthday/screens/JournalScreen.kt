package com.growthday.growthday.ui.screens

import ToolBar
import android.annotation.SuppressLint
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavController
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import com.growthday.growthday.R
import com.growthday.growthday.models.SearchJournalModel
import com.growthday.growthday.views.GrowthCoinSnackbar
import com.growthday.growthday.views.journal.CreateJournal
import com.growthday.growthday.views.journal.JournalDetail
import com.growthday.growthday.views.journal.JournalList
import com.growthday.growthday.views.journal.JournalPrivacyButton
import com.growthday.growthday.views.journal.JournalShareButton
import com.growthday.growthday.views.journal.JournalUpdate

// local to provide Journal NavController
val LocalJournalNavController = staticCompositionLocalOf<NavController> {
    error("No NavController provided")
}

@Composable
fun JournalScreen() {
    val navController = rememberNavController()
    val viewModel: SearchJournalModel = viewModel()

    CompositionLocalProvider(LocalJournalNavController provides navController) {
        NavHost(navController, startDestination = "journals") {
            composable("journals") {
                JournalSearch(viewModel)
            }
            composable("journal_create") {
                CreateJournal(viewModel, navController)
            }
            composable(
                "journal_update/{journalId}",
                arguments = listOf(navArgument("journalId") { type = NavType.StringType })
            ) { backStackEntry ->
                val journalId = backStackEntry.arguments?.getString("journalId")
                val journal = viewModel.journals.collectAsState().value.find { it.id == journalId }
                journal?.let {
                    JournalUpdate(journal = it, viewModel, navController = navController)
                }
            }
            composable(
                "journal_detail/{journalId}",
                arguments = listOf(navArgument("journalId") { type = NavType.StringType })
            ) { backStackEntry ->
                val journalId = backStackEntry.arguments?.getString("journalId")
                val journal = viewModel.journals.collectAsState().value.find { it.id == journalId }
                journal?.let {
                    JournalDetail(journal = it, viewModel, navController = navController)
                }
            }
        }
    }
}

@SuppressLint("UnusedMaterial3ScaffoldPaddingParameter")
@Composable
fun JournalSearch(viewModel: SearchJournalModel) {
    val growthCoin by viewModel.growthCoin.collectAsState()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
    ) {
        ToolBar(
            title = stringResource(R.string.journal),
            isVisible = true,
            onBackClick = null,
            actions = {
                JournalShareButton()
                JournalPrivacyButton()
            },
        )
        JournalList(viewModel = viewModel)
        GrowthCoinSnackbar(title = stringResource(R.string.journal_submitted), coinCount = 1, visible = growthCoin != null, onDismiss = {
            viewModel.resetGrowthCoin()
        } )
    }
}
