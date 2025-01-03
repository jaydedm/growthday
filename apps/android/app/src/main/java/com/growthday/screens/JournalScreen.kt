package com.growthday.screens

import ToolBar
import android.annotation.SuppressLint
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.growthday.R
import com.growthday.models.CreateJournalViewModel
import com.growthday.models.SearchJournalModel
import com.growthday.navigation.LocalSearchJournalViewModelProvider
import com.growthday.views.GrowthCoinSnackbar
import com.growthday.views.journal.JournalList
import com.growthday.views.journal.JournalPrivacyButton

@SuppressLint("UnusedMaterial3ScaffoldPaddingParameter")
@Composable
fun JournalScreen() {
    val viewModel: SearchJournalModel = LocalSearchJournalViewModelProvider.current
    val createVm: CreateJournalViewModel = hiltViewModel()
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
            modifier = Modifier.padding(start = 8.dp),
            actions = {
                JournalPrivacyButton()
            },
        )
        JournalList(viewModel = viewModel, createVm = createVm)
        GrowthCoinSnackbar(
            title = stringResource(R.string.journal_submitted),
            coinCount = 1,
            visible = growthCoin != null,
            onDismiss = {
                viewModel.resetGrowthCoin()
            })
    }
}
