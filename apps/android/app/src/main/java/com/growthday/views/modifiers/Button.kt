package com.growthday.views.modifiers

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonColors
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.unit.dp

enum class ButtonType {
    Ghost,
    Primary,
    Secondary
}

@Composable
fun Button(
    modifier: Modifier,
    enabled: Boolean = true,
    type: ButtonType,
    onClick: () -> Unit,
    colors: ButtonColors? = null,
    shape: Shape = ButtonDefaults.shape,
    content: @Composable () -> Unit
) {

    val style = when (type) {
        ButtonType.Ghost -> ButtonStyles.ghost()
        ButtonType.Secondary -> ButtonStyles.secondary()
        else -> ButtonStyles.primary()
    }

    if (type == ButtonType.Ghost) {
        TextButton(
            onClick = onClick,
            modifier = modifier,
            enabled = enabled,
            shape = shape,
            colors = if (colors != null) colors else style.colors,
            border = style.border,
        ) {
            content()
        }
    } else {
        Button(
            onClick = onClick,
            modifier = modifier,
            enabled = enabled,
            shape = shape,
            colors = if (colors != null) colors else style.colors,
            border = style.border
        ) {
            content()
        }
    }
}

private object ButtonStyles {

    data class ButtonStyle(
        val colors: ButtonColors,
        val border: BorderStroke? = null,
    )

    @Composable
    fun ghost(): ButtonStyle {
        return ButtonStyle(
            colors = ButtonDefaults.buttonColors(
                containerColor = Color.Transparent,
                contentColor = MaterialTheme.colorScheme.primary,
                disabledContainerColor = Color.Transparent
            ),
        )
    }

    @Composable
    fun secondary(): ButtonStyle {
        return ButtonStyle(
            colors = ButtonDefaults.buttonColors(
                containerColor = MaterialTheme.colorScheme.background,
                contentColor = MaterialTheme.colorScheme.onBackground
            ),
            border = BorderStroke(1.dp, Color.LightGray),
        )
    }

    @Composable
    fun primary(): ButtonStyle {
        return ButtonStyle(
            colors = ButtonDefaults.buttonColors(
                containerColor = MaterialTheme.colorScheme.primary,
                contentColor = MaterialTheme.colorScheme.onPrimary
            ),
        )
    }
}

object ButtonModifiers {
    fun Modifier.buttonDefault(): Modifier = this.then(
        Modifier
            .padding(horizontal = 16.dp, vertical = 4.dp)
            .height(45.dp)
    )
}
