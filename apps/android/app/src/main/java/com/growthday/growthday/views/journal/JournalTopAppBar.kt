package com.growthday.growthday.views.journal

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier

@ExperimentalMaterial3Api
@Composable
fun JournalTopAppBar(
    formattedDate: String,
    onBackClick: () -> Unit,
) {
    TopAppBar(
        modifier = Modifier.background(MaterialTheme.colorScheme.primary),
        title = { Text(formattedDate) },
        navigationIcon = {
            IconButton(onClick = onBackClick) {
                Icon(imageVector = Icons.Default.ArrowBack, contentDescription = null)
            }
        },
        windowInsets = WindowInsets(top = 0, bottom = 0),
        actions = {
            JournalShareButton()
            JournalPrivacyButton()
        }
    )
}
