package com.growthday.models

import androidx.compose.runtime.Composable
import androidx.lifecycle.ViewModel
import com.growthday.models.state.BottomSheetState
import kotlinx.coroutines.flow.MutableStateFlow

class BottomSheetViewModel : ViewModel() {
    private val _bottomSheetState = MutableStateFlow<BottomSheetState>(BottomSheetState.Dismissed)
    val bottomSheetState: MutableStateFlow<BottomSheetState> = _bottomSheetState

    fun show(content: @Composable () -> Unit) {
        _bottomSheetState.value = BottomSheetState.Content(content)
    }

    fun hide() {
        _bottomSheetState.value = BottomSheetState.Dismissed
    }
}
