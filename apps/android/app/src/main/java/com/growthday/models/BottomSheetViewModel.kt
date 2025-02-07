package com.growthday.models

import androidx.compose.runtime.Composable
import androidx.lifecycle.ViewModel
import com.growthday.models.state.BottomSheetState
import kotlinx.coroutines.flow.MutableStateFlow

class BottomSheetViewModel : ViewModel() {
    private val _bottomSheetState = MutableStateFlow<BottomSheetState>(BottomSheetState.Dismissed)
    val bottomSheetState: MutableStateFlow<BottomSheetState> = _bottomSheetState

    fun show(
        dismissible: Boolean = true,
        content: @Composable () -> Unit,
    ) {
        _bottomSheetState.value = BottomSheetState.Content(
            content = content,
            dismissible = dismissible
        )
    }

    fun hide() {
        _bottomSheetState.value = BottomSheetState.Dismissed
    }
}
