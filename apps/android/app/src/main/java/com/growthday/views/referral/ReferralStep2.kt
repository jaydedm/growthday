package com.growthday.views.referral

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material3.BottomSheetDefaults
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ElevatedCard
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.SnackbarDuration
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.ClipboardManager
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import com.growthday.R
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ReferralStep2(
    referralCode: String,
    isUpdating: Boolean,
    onReferralCodeChange: (String) -> Unit,
    onSaveReferralCode: suspend (String) -> Unit
) {
    val referralLink = "https://www.growthday.com/?via=$referralCode"
    val coroutineScope = rememberCoroutineScope()
    val snackbarHostState = remember { SnackbarHostState() }
    var isActionSheetPresented by rememberSaveable { mutableStateOf(false) }
    val modalBottomSheetState = rememberModalBottomSheetState()
    val clipboardManager = LocalClipboardManager.current
    val copyMessage =  stringResource(R.string.copied_message)

    ElevatedCard(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 16.dp, horizontal = 8.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .background(MaterialTheme.colorScheme.background)
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            Text(
                text = stringResource(R.string.step_2),
                style = typography(textVariant = TextVariant.CaptionSemiBold),
                color = MaterialTheme.colorScheme.secondary,
                textAlign = TextAlign.Start
            )

            Text(
                text = stringResource(R.string.copy_referral_link),
                style = typography(textVariant = TextVariant.SubHeading1),
                textAlign = TextAlign.Start
            )

            ReferralLinkRow(
                referralLink = referralLink,
                onEditClick = { isActionSheetPresented = true }
            )

            Text(
                text = stringResource(R.string.track_and_credit_info),
                style = typography(textVariant = TextVariant.Body),
                textAlign = TextAlign.Start
            )

            Button(
                onClick = {
                    copyToClipboard(clipboardManager, referralLink, snackbarHostState, coroutineScope, copyMessage)
                },
                enabled = !isUpdating,
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(text = stringResource(R.string.copy_link_button))
            }
        }
    }

    SnackbarHost(
        hostState = snackbarHostState,
        modifier = Modifier.padding(8.dp)
    )

    if (isActionSheetPresented) {
        ModalBottomSheet(
            onDismissRequest = { isActionSheetPresented = false },
            sheetState = modalBottomSheetState,
            dragHandle = { BottomSheetDefaults.DragHandle() },
        ) {
            EditReferralCodeSheet(
                referralCode = referralCode,
                onReferralCodeChange = onReferralCodeChange,
                onSave = onSaveReferralCode,
                isUpdating = isUpdating,
                onDismiss = { isActionSheetPresented = false }
            )
        }
    }
}

@Composable
private fun ReferralLinkRow(referralLink: String, onEditClick: () -> Unit) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .background(MaterialTheme.colorScheme.surfaceContainerLow, MaterialTheme.shapes.small)
            .padding(16.dp)
    ) {
        Text(
            text = referralLink,
            color = MaterialTheme.colorScheme.primary,
            style = typography(textVariant = TextVariant.Body),
            maxLines = 2,
            modifier = Modifier.weight(1f)
        )

        Spacer(modifier = Modifier.width(8.dp))

        IconButton(onClick = onEditClick) {
            Icon(
                imageVector = Icons.Default.Edit,
                contentDescription = stringResource(R.string.edit),
                tint = MaterialTheme.colorScheme.onSurface
            )
        }
    }
}

private fun copyToClipboard(
    clipboardManager: ClipboardManager,
    referralLink: String,
    snackbarHostState: SnackbarHostState,
    coroutineScope: CoroutineScope,
    copyMessage: String
) {
    clipboardManager.setText(AnnotatedString(referralLink))
    coroutineScope.launch {
        snackbarHostState.showSnackbar(
            message = copyMessage,
            duration = SnackbarDuration.Short
        )
    }
}

@Composable
fun EditReferralCodeSheet(
    referralCode: String,
    onReferralCodeChange: (String) -> Unit,
    onSave: suspend (String) -> Unit,
    isUpdating: Boolean,
    onDismiss: () -> Unit
) {
    var newReferralCode by remember { mutableStateOf(referralCode) }
    val coroutineScope = rememberCoroutineScope()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text(
            text = stringResource(R.string.customize_referral_link),
            style = typography(textVariant = TextVariant.SubHeading1)
        )

        OutlinedTextField(
            value = newReferralCode,
            onValueChange = { newReferralCode = it },
            label = { Text(stringResource(R.string.referral_code_label)) },
            modifier = Modifier.fillMaxWidth(),
        )

        Button(
            onClick = {
                coroutineScope.launch {
                    onSave(newReferralCode)
                    onReferralCodeChange(newReferralCode)
                    onDismiss()
                }
            },
            enabled = !isUpdating && newReferralCode.isNotEmpty(),
            modifier = Modifier.fillMaxWidth()
        ) {
            if (isUpdating) {
                CircularProgressIndicator(
                    modifier = Modifier.size(24.dp),
                    strokeWidth = 2.dp
                )
            } else {
                Text(text = stringResource(R.string.save))
            }
        }
    }
}

@Preview(showBackground = true)
@Composable
fun ReferralStep2Preview() {
    ReferralStep2(
        referralCode = "REF12345",
        isUpdating = false,
        onReferralCodeChange = {},
        onSaveReferralCode = {}
    )
}
