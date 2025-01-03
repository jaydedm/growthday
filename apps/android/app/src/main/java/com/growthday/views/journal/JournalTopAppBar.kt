package com.growthday.views.journal

import ToolBar
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.runtime.Composable

@ExperimentalMaterial3Api
@Composable
fun JournalTopAppBar(
    title: String,
    onBackClick: () -> Unit,
) {
    ToolBar(
        title = title,
        isVisible = true,
        onBackClick = onBackClick,
        actions = {
            JournalPrivacyButton()
        },
    )
}
