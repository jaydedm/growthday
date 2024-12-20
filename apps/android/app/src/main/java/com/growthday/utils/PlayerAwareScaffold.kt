package com.growthday.utils

import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.material3.FabPosition
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.ScaffoldDefaults
import androidx.compose.material3.contentColorFor
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import com.growthday.enums.PlayerMode
import com.growthday.extensions.miniPlayerPadding
import com.growthday.models.state.MediaPlayerUIState

@Composable
fun PlayerAwareScaffold(
    modifier: Modifier = Modifier,
    topBar: @Composable (() -> Unit) = {},
    bottomBar: @Composable (() -> Unit) = {},
    snackbarHost: @Composable (() -> Unit) = {},
    floatingActionButton: @Composable (() -> Unit) = {},
    floatingActionButtonPosition: FabPosition = FabPosition.End,
    containerColor: Color = MaterialTheme.colorScheme.background,
    contentColor: Color = contentColorFor(containerColor),
    contentWindowInsets: WindowInsets = ScaffoldDefaults.contentWindowInsets,
    content: @Composable ((PaddingValues) -> Unit)
) {
    val playerVisible by MediaPlayerUIState.isVisible.observeAsState(false)
    val playerMode by MediaPlayerUIState.mode.observeAsState(PlayerMode.FULL)
    Scaffold(
        containerColor = containerColor,
        topBar = topBar,
        bottomBar = bottomBar,
        snackbarHost = snackbarHost,
        floatingActionButton = floatingActionButton,
        floatingActionButtonPosition = floatingActionButtonPosition,
        contentWindowInsets = contentWindowInsets,
        contentColor = contentColor,
        modifier = modifier
            .miniPlayerPadding(
                playerVisible = playerVisible,
                playerMode = playerMode
            )
    ) { padding ->
        content(padding)
    }
}
