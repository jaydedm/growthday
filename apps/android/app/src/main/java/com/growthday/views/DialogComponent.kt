package com.growthday.views

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties

@Composable
fun DialogComponent(
    title: String?,
    body: AnnotatedString?,
    onDismissRequest: () -> Unit,
    isCancelable: Boolean = true,
    firstDialogButton: DialogButton,
    isFirstButtonOutlined: Boolean = false,
    secondDialogButton: DialogButton? = null,
    isSecondButtonOutlined: Boolean = false,
) {
    Dialog(
        onDismissRequest = onDismissRequest,
        properties = DialogProperties(
            dismissOnBackPress = isCancelable,
            dismissOnClickOutside = isCancelable
        )
    ) {
        Card(
            shape = RoundedCornerShape(8.dp),
            colors = CardDefaults.cardColors(
                containerColor = MaterialTheme.colorScheme.background,
            ),
            elevation = CardDefaults.cardElevation(
                defaultElevation = 2.dp
            )
        ) {
            Column(
                modifier = Modifier.padding(24.dp),
                verticalArrangement = Arrangement.Center,
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                title?.let {
                    Text(
                        text = it,
                        textAlign = TextAlign.Center,
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                }

                body?.let {
                    Text(
                        text = it,
                        textAlign = TextAlign.Center,
                    )
                    Spacer(modifier = Modifier.height(24.dp))
                }

                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    DynamicButton(
                        modifier = Modifier.fillMaxWidth(),
                        text = firstDialogButton.text,
                        onClick = firstDialogButton.onClick,
                        isOutlined = isFirstButtonOutlined
                    )

                    secondDialogButton?.let {
                        Spacer(modifier = Modifier.width(24.dp))

                        DynamicButton(
                            modifier = Modifier.fillMaxWidth(),
                            text = it.text,
                            onClick = it.onClick,
                            isOutlined = isSecondButtonOutlined
                        )
                    }
                }
            }
        }
    }
}

data class DialogButton(
    val text: String,
    val onClick: () -> Unit,
)
