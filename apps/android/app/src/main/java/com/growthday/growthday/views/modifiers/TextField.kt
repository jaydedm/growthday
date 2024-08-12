package com.growthday.growthday.views.modifiers

import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.TextFieldColors
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.res.vectorResource
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.dp
import com.growthday.growthday.R
import com.growthday.growthday.utils.Identifiers


@Composable
fun TextField(
    modifier: Modifier,
    type: TextFieldType,
    isError: Boolean = false,
    supportingText: @Composable () -> Unit = {},
    value: String,
    onValueChange: (String) -> Unit,
    keyboardOptions: KeyboardOptions? = null,
    keyboardActions: KeyboardActions? = null,
    label: @Composable () -> Unit,
) {
    val style = when (type) {
        TextFieldType.Numeric -> TextFieldStyles.numeric()
        TextFieldType.Password -> TextFieldStyles.password()
        TextFieldType.Search -> TextFieldStyles.search(value, onValueChange)
        else -> TextFieldStyles.default()
    }
    OutlinedTextField(
        value = value,
        onValueChange = onValueChange,
        keyboardActions = keyboardActions ?: KeyboardActions.Default,
        keyboardOptions = keyboardOptions ?: style.keyboardOptions,
        visualTransformation = style.visualTransformation,
        modifier = modifier,
        shape = style.shape,
        singleLine = style.singleLine,
        colors = style.colors,
        label = label,
        supportingText = supportingText,
        isError = isError,
        trailingIcon = style.trailingIcon,
    )
}

enum class TextFieldType {
    Password,
    Numeric,
    Search,
    Default
}

private object TextFieldStyles {

    data class TextFieldStyle(
        val colors: TextFieldColors,
        val shape: Shape,
        val singleLine: Boolean = false,
        val trailingIcon: @Composable () -> Unit = {},
        val visualTransformation: VisualTransformation = VisualTransformation.None,
        val keyboardOptions: KeyboardOptions = KeyboardOptions.Default
    )

    @Composable
    fun default(): TextFieldStyle {
        return TextFieldStyle(
            colors = OutlinedTextFieldDefaults.colors(
                unfocusedContainerColor = MaterialTheme.colorScheme.background,
                focusedContainerColor = MaterialTheme.colorScheme.background,
                unfocusedBorderColor = MaterialTheme.colorScheme.surfaceContainerLow,
                unfocusedLabelColor = MaterialTheme.colorScheme.onBackground,
                focusedBorderColor = MaterialTheme.colorScheme.primary,
                focusedLabelColor = MaterialTheme.colorScheme.primary,
                focusedTextColor = MaterialTheme.colorScheme.onBackground,
                unfocusedTextColor = MaterialTheme.colorScheme.onSurface,
                errorTextColor = MaterialTheme.colorScheme.onSurface,
                cursorColor = MaterialTheme.colorScheme.onSurface
            ),
            singleLine = true,
            shape = RoundedCornerShape(8.dp),
        )
    }

    @Composable
    fun password(): TextFieldStyle {
        var passwordVisible by remember { mutableStateOf(false) }
        return TextFieldStyle(
            colors = default().colors,
            shape = default().shape,
            singleLine = default().singleLine,
            visualTransformation = if (passwordVisible) VisualTransformation.None else PasswordVisualTransformation(),
            trailingIcon = {
                IconButton(
                    onClick = { passwordVisible = !passwordVisible },
                    modifier = Modifier.testTag(Identifiers.TOGGLE_VISIBILITY_BUTTON)
                ) {
                    if (passwordVisible) {
                        Icon(
                            imageVector = ImageVector.vectorResource(R.drawable.ic_show),
                            contentDescription = stringResource(R.string.hide_password),
                            tint = Color.Unspecified,
                            modifier = Modifier
                                .size(24.dp)
                                .testTag(Identifiers.HIDE_PASSWORD_ICON)
                        )
                    } else {
                        Icon(
                            imageVector = ImageVector.vectorResource(R.drawable.ic_hide),
                            contentDescription = stringResource(R.string.show_password),
                            tint = Color.Unspecified,
                            modifier = Modifier
                                .size(24.dp)
                                .testTag((Identifiers.SHOW_PASSWORD_ICON))
                        )
                    }
                }
            }
        )
    }

    @Composable
    fun numeric(): TextFieldStyle {
        return TextFieldStyle(
            colors = default().colors,
            shape = default().shape,
            singleLine = true,
            keyboardOptions = KeyboardOptions.Default.copy(
                keyboardType = KeyboardType.Number
            )
        )
    }

    @Composable
    fun search(value: String, onValueChange: (String) -> Unit): TextFieldStyle {
        val keyboardController = LocalSoftwareKeyboardController.current
        return TextFieldStyle(
            colors = default().colors,
            shape = default().shape,
            singleLine = true,
            trailingIcon = {
                if (value.isNotEmpty()) {
                    IconButton(
                        onClick = {
                            onValueChange("")
                            keyboardController?.show()
                        }
                    ) {
                        Icon(
                            imageVector = Icons.Filled.Close,
                            contentDescription = "Clear text",
                            tint = MaterialTheme.colorScheme.onBackground
                        )
                    }
                }
            }
        )
    }
}

object TextFieldModifiers {
    fun Modifier.textFieldDefault(): Modifier = this.then(
        Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp)
    )
}
