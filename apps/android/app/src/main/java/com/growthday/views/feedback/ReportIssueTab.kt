package com.growthday.views.feedback

import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Modifier
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.amplifyframework.datastore.generated.model.GrowthCoinTransactionSourceEvent
import com.growthday.LocalAuthSession
import com.growthday.R
import com.growthday.models.AuthSessionModel
import com.growthday.models.FeedbackViewModel
import com.growthday.views.GrowthCoinSnackbar
import kotlinx.coroutines.launch

@Composable
fun ReportIssueTab(
    viewModel: FeedbackViewModel = hiltViewModel()
) {
    val scope = rememberCoroutineScope()
    val context = LocalContext.current
    val focusManager = LocalFocusManager.current
    val authSessionModel: AuthSessionModel = LocalAuthSession.current

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp)
            .imePadding()
            .pointerInput(Unit) {
                detectTapGestures(onTap = {
                    focusManager.clearFocus()
                })
            }
    ) {
        FeedbackCategoryPicker(
            title = stringResource(R.string.location_of_issue),
            selection = viewModel.primaryCategory,
            onSelectionChange = { viewModel.primaryCategory = it },
            categories = viewModel.feedbackFeatureCategories
        )

        Spacer(modifier = Modifier.height(8.dp))

        OutlinedTextField(
            value = viewModel.title,
            onValueChange = { viewModel.title = it },
            label = { Text(stringResource(R.string.give_issue_a_title)) },
            modifier = Modifier.fillMaxWidth(),
        )

        Spacer(modifier = Modifier.height(24.dp))

        OutlinedTextField(
            value = viewModel.description,
            onValueChange = {
                viewModel.description = it
            },
            label = { Text(stringResource(R.string.describe_your_issue)) },
            modifier = Modifier
                .fillMaxWidth()
                .height(height = 140.dp),
        )

        Spacer(modifier = Modifier.height(24.dp))

        FeedbackImage(
            imageUri = viewModel.imageUri,
            onImageChange = { viewModel.imageUri = it },
        )

        Spacer(modifier = Modifier.height(24.dp))

        FeedbackSubmitButton(
            isSubmitting = viewModel.isSubmitting,
            isDisabled = viewModel.title.isEmpty() || viewModel.description.isEmpty()
        ) {
            viewModel.submitFeedback(
                context = context,
                email = authSessionModel.email.value.orEmpty(),
                type = "Bug"
            ) {
                focusManager.clearFocus()
                scope.launch {
                    viewModel.rewardCoin(sourceEvent = GrowthCoinTransactionSourceEvent.ISSUE_REPORTED)
                }
            }
        }
    }

    GrowthCoinSnackbar(
        title = stringResource(R.string.feedback_submitted),
        coinCount = viewModel.growthCoin?.coinsAdded ?: 1,
        visible = viewModel.growthCoin != null,
        onDismiss = { viewModel.growthCoin = null }
    )
}

@Preview(showBackground = true)
@Composable
fun ReportIssueTabPreview() {
    ReportIssueTab()
}
