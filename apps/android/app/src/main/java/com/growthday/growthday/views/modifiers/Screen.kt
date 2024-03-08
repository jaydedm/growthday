package com.growthday.growthday.views.modifiers

import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

object ScreenModifiers {
    fun Modifier.screenDefault(): Modifier = this.then(
        Modifier
            .fillMaxSize()
            .padding(horizontal = 16.dp)
    )
}
