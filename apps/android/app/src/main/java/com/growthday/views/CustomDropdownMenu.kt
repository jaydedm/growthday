package com.growthday.views

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowDropDown
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.growthday.styles.TextVariant
import com.growthday.styles.typography

@Composable
fun CustomDropdownMenu(
    onClick: () -> Unit,
    onDismiss: () -> Unit,
    buttonLabel: String,
    expanded: Boolean,
    menuItems: @Composable () -> Unit
) {
    Box {
        DropdownButton(
            onClick = onClick,
            label = buttonLabel
        )
        DropdownMenu(
            expanded = expanded,
            containerColor = MaterialTheme.colorScheme.background,
            onDismissRequest = onDismiss,
        ) {
            menuItems()
        }
    }
}

@Composable
private fun DropdownButton(
    onClick: () -> Unit,
    label: String,
) {
    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.Center,
        modifier = Modifier
            .clickable {
                onClick()
            }
    ) {
        Text(
            text = label,
            style = typography(TextVariant.Body),
        )
        Spacer(modifier = Modifier.padding(horizontal = 4.dp))
        Icon(
            imageVector = Icons.Filled.ArrowDropDown,
            contentDescription = null,
        )
    }
}
