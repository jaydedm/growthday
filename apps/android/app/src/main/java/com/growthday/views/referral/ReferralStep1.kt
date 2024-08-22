package com.growthday.views.referral

import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ElevatedCard
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import com.growthday.R
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.isValidEmail
import kotlinx.coroutines.launch

@Composable
fun ReferralStep1(
    paypalEmail: String,
    initialPaypalEmail: String,
    isUpdating: Boolean,
    onPaypalEmailChange: (String) -> Unit,
    onUpdateClick: suspend () -> Unit
) {
    val coroutineScope = rememberCoroutineScope()
    val focusManager = LocalFocusManager.current

    val isButtonEnabled = !isUpdating &&
        paypalEmail != initialPaypalEmail &&
        paypalEmail.isNotEmpty() &&
        isValidEmail(paypalEmail)

    ElevatedCard(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 16.dp, horizontal = 8.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .pointerInput(Unit) {
                    detectTapGestures { focusManager.clearFocus() }
                }
                .background(MaterialTheme.colorScheme.background)
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            Text(
                text = stringResource(R.string.step_1),
                style = typography(textVariant = TextVariant.CaptionSemiBold),
                color = MaterialTheme.colorScheme.secondary,
                textAlign = TextAlign.Start,
                modifier = Modifier.fillMaxWidth()
            )

            Text(
                text = stringResource(R.string.enter_paypal_email_description),
                style = typography(textVariant = TextVariant.SubHeading1),
                textAlign = TextAlign.Start,
                modifier = Modifier.fillMaxWidth()
            )

            OutlinedTextField(
                value = paypalEmail,
                onValueChange = onPaypalEmailChange,
                label = { Text(stringResource(R.string.enter_paypal_email_hint)) },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email),
                modifier = Modifier.fillMaxWidth(),
            )

            Button(
                onClick = {
                    coroutineScope.launch { onUpdateClick() }
                },
                enabled = isButtonEnabled,
                modifier = Modifier.fillMaxWidth()
            ) {
                if (isUpdating) {
                    CircularProgressIndicator(
                        modifier = Modifier
                            .size(24.dp)
                            .align(Alignment.CenterVertically),
                        strokeWidth = 2.dp // Thinner indicator
                    )
                } else {
                    Text(text = stringResource(R.string.update))
                }
            }
        }
    }
}

@Preview(showBackground = true)
@Composable
fun ReferralStep1Preview() {
    ReferralStep1(
        paypalEmail = "example@example.com",
        initialPaypalEmail = "example@example.com",
        isUpdating = false,
        onPaypalEmailChange = {},
        onUpdateClick = {}
    )
}
