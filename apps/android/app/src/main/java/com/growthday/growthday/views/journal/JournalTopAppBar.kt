package com.growthday.growthday.views.journal

import ToolBar
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.runtime.Composable

@ExperimentalMaterial3Api
@Composable
fun JournalTopAppBar(
    formattedDate: String,
    onBackClick: () -> Unit,
) {
    ToolBar(
        title = formattedDate,
        isVisible = true,
        onBackClick = onBackClick,
        actions = {
            JournalShareButton()
            JournalPrivacyButton()
        },
    )
}
