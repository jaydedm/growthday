package com.growthday.views

import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import com.growthday.models.BottomSheetViewModel
import com.growthday.models.state.BottomSheetState

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun BottomSheetProvider() {
    val viewModel = LocalBottomSheetModelProvider.current
    val bottomSheetState by viewModel.bottomSheetState.collectAsState()
    when (val state = bottomSheetState) {
        is BottomSheetState.Content -> {
            val sheetState = rememberModalBottomSheetState(
                skipPartiallyExpanded = true,
                confirmValueChange = {
                    state.dismissible
                }
            )
            ModalBottomSheet(
                onDismissRequest = {
                    viewModel.hide()
                },
                contentWindowInsets = { WindowInsets(0) },
                sheetState = sheetState,
                modifier = Modifier.navigationBarsPadding()
            ) {
                state.content()
            }
        }

        BottomSheetState.Dismissed -> {}
    }
}

val LocalBottomSheetModelProvider =
    compositionLocalOf<BottomSheetViewModel> { error("No LocalBottomSheetModelProvider found!") }
