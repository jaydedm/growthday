package com.growthday.views.feedback

import android.content.Context
import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.growthday.LocalAuthSession
import com.growthday.R
import com.growthday.models.AuthSessionModel
import com.growthday.models.FeedbackViewModel
import com.growthday.views.GrowthCoinSnackbar

@Composable
fun SupportTab(
    viewModel: FeedbackViewModel = hiltViewModel()
) {
    var isSuccessToastPresented by remember { mutableStateOf(false) }
    val context = LocalContext.current
    val supportCategories = listOf(stringResource(R.string.general_question), stringResource(R.string.membership_question))
    val authSessionModel: AuthSessionModel = LocalAuthSession.current

    val focusManager = LocalFocusManager.current

        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(all = 16.dp)
                .imePadding()
                .pointerInput(Unit) {
                    detectTapGestures(onTap = {
                        focusManager.clearFocus()
                    })
                }
        ) {
            FeedbackCategoryPicker(
                title = stringResource(R.string.select_topic),
                selection = viewModel.primaryCategory,
                onSelectionChange = { viewModel.primaryCategory = it },
                categories = supportCategories
            )

            Spacer(modifier = Modifier.height(8.dp))

            OutlinedTextField(
                value = viewModel.title,
                onValueChange = { viewModel.title = it },
                label = {Text(stringResource(R.string.subject))},
                modifier = Modifier.fillMaxWidth(),
            )

            Spacer(modifier = Modifier.height(24.dp))

            OutlinedTextField(
                value = viewModel.description,
                onValueChange = {
                    viewModel.description = it
                },
                label = { Text(stringResource(R.string.how_can_we_help)) },
                modifier = Modifier.fillMaxWidth().height(height = 140.dp),
            )

            Spacer(modifier = Modifier.height(24.dp))

            EmailSupportLink(context = context)

            Spacer(modifier = Modifier.height(24.dp))

            FeedbackSubmitButton(
                isSubmitting = viewModel.isSubmitting,
                isDisabled = viewModel.title.isEmpty() || viewModel.description.isEmpty()
            ) {
                viewModel.submitFeedback(
                    context = context,
                    email = authSessionModel.email.value.orEmpty(),
                    type = "Support"
                ) {
                    focusManager.clearFocus()
                    isSuccessToastPresented = true
                }
            }
        }

        GrowthCoinSnackbar(
            title = stringResource(R.string.feedback_submitted),
            coinCount = 0,
            visible = isSuccessToastPresented,
            onDismiss = { isSuccessToastPresented = false }
        )

}

@Composable
fun EmailSupportLink(context: Context) {
    Row {
        Text(stringResource(R.string.or_email_us_at) , style = MaterialTheme.typography.bodyMedium)
        Spacer(modifier = Modifier.width(4.dp))
        Text("support@growthday.com", color = MaterialTheme.colorScheme.primary, style = MaterialTheme.typography.bodyMedium,
            modifier = Modifier.clickable {  val intent = Intent(Intent.ACTION_SENDTO).apply {
                data = Uri.parse("mailto:support@growthday.com")
            }
                context.startActivity(intent)  })

    }
}

@Preview(showBackground = true)
@Composable
fun SupportTabPreview() {
    SupportTab()
}
