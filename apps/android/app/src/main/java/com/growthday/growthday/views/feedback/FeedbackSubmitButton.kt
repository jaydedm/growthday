package com.growthday.growthday.views.feedback

import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.wrapContentHeight
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import com.growthday.growthday.R
import com.growthday.growthday.views.modifiers.Button
import com.growthday.growthday.views.modifiers.ButtonType

@Composable
fun FeedbackSubmitButton(
    isSubmitting: Boolean,
    isDisabled: Boolean,
    action: () -> Unit
) {
    Button(
        onClick = { action() },
        modifier = Modifier
            .fillMaxWidth()
            .wrapContentHeight(),
        enabled = !isDisabled && !isSubmitting,
        type = ButtonType.Primary,
        content = {
            if (isSubmitting) {
                CircularProgressIndicator(
                    modifier = Modifier.size(24.dp),
                    strokeWidth = 2.dp
                )
            } else {
                Text(
                    text = stringResource(R.string.submit),
                    style = MaterialTheme.typography.bodyMedium
                )
            }
        }
    )
}

@Preview(showBackground = true)
@Composable
fun FeedbackSubmitButtonPreview() {
    FeedbackSubmitButton(
        isSubmitting = false,
        isDisabled = false,
        action = { /* Do something */ }
    )
}
