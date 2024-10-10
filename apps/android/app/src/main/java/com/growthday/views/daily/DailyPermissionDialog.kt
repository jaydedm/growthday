package com.growthday.views.daily

import androidx.compose.runtime.Composable
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.AnnotatedString
import com.google.accompanist.permissions.ExperimentalPermissionsApi
import com.google.accompanist.permissions.MultiplePermissionsState
import com.growthday.R
import com.growthday.utils.openAppSettings
import com.growthday.views.DialogButton
import com.growthday.views.DialogComponent
import kotlinx.coroutines.launch

@OptIn(ExperimentalPermissionsApi::class)
@Composable
fun DailyPermissionDialog(permissionsState: MultiplePermissionsState) {
    val scope = rememberCoroutineScope()
    val context = LocalContext.current
    DialogComponent(
        title = stringResource(R.string.permissions),
        body = AnnotatedString(
            if (permissionsState.shouldShowRationale) {
                stringResource(R.string.daily_permission_rationale_title)
            } else {
                stringResource(R.string.daily_permission_title)
            }
        ),
        onDismissRequest = {},
        isCancelable = false,
        isFirstButtonOutlined = true,
        firstDialogButton = DialogButton(
            text = if (permissionsState.shouldShowRationale) {
                stringResource(R.string.open_settings)
            } else {
                stringResource(R.string.grant_permissions)
            },
            onClick = {
                if (permissionsState.shouldShowRationale) {
                    openAppSettings(context)
                } else {
                    scope.launch {
                        permissionsState.launchMultiplePermissionRequest()
                    }
                }
            }
        )
    )
}
