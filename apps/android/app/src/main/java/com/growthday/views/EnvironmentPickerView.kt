package com.growthday.views

import android.content.Context
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.enums.AppEnvironment
import com.growthday.views.modifiers.Button
import com.growthday.views.modifiers.ButtonModifiers.buttonDefault
import com.growthday.views.modifiers.ButtonType

@Composable
fun EnvironmentPicker() {
    val context = LocalContext.current

    val initialEnvironment = AppEnvironment.load(context)
    var selectedEnvironment by remember { mutableStateOf(initialEnvironment) }

    Column {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 4.dp)
        ) {
            AppEnvironment.entries.forEach { env ->
                val isSelected = env == selectedEnvironment
                Button(
                    modifier = Modifier
                        .buttonDefault()
                        .weight(1f),
                    type = if (isSelected) ButtonType.Primary else ButtonType.Secondary,
                    onClick = {
                        selectedEnvironment = env
                        AppEnvironment.save(context, env)
                    })
                {
                    Text(
                        text = env.displayName,
                        style = typography(TextVariant.ButtonSmall)
                    )
                }
            }
        }
    }
}
