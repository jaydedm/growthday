package com.growthday.views

import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.ui.window.Dialog
import com.growthday.models.DialogViewModel
import com.growthday.models.state.DialogState

@Composable
fun DialogContainer() {
    val viewModel = LocalDialogModelProvider.current
    val dialogState by viewModel.dialogState.collectAsState()

    when (val state = dialogState) {
        is DialogState.Content -> {
            Dialog(
                onDismissRequest = { viewModel.dismissDialog() },
            ) {
                state.content()
            }
        }

        DialogState.Dismissed -> {}
    }
}

val LocalDialogModelProvider =
    compositionLocalOf<DialogViewModel> { error("No LocalDialogModelProvider found!") }
