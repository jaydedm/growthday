package com.growthday.views.dashboard

import androidx.compose.runtime.Composable
import com.growthday.screens.CheckListScreen

@Composable
fun ChecklistSheet(
    growthLoopStepId: String,
    onClose: () -> Unit
) {
    CheckListScreen(
        growthLoopStepId = growthLoopStepId,
        onBackTap = onClose
    )
}
