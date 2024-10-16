package com.growthday.views

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.unit.dp

@Composable
fun DynamicButton(
    text: String,
    isOutlined: Boolean,
    onClick: () -> Unit,
    isEnabled: Boolean = true,
    modifier: Modifier = Modifier,
) {
    if (isOutlined) {
        OutlinedButton(
            onClick = onClick,
            enabled = isEnabled,
            modifier = modifier
                .width(180.dp)
                .padding(vertical = 4.dp)
                .clip(RoundedCornerShape(10.dp)),
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.primary)
        ) {
            Text(
                text = text,
                color = MaterialTheme.colorScheme.primary
            )
        }
    } else {
        Button(
            onClick = onClick,
            enabled = isEnabled,
            modifier = modifier
                .width(180.dp)
                .padding(vertical = 4.dp)
                .clip(RoundedCornerShape(10.dp)),
            colors = ButtonDefaults.buttonColors(
                containerColor = MaterialTheme.colorScheme.primary,
                contentColor = MaterialTheme.colorScheme.onPrimary
            )
        ) {
            Text(text = text)
        }
    }
}
