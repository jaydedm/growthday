package com.growthday.screens.settings

import ToolBar
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.growthday.R
import com.growthday.models.ProfileSettingsViewModel
import com.growthday.models.SnackbarManager
import com.growthday.models.state.ProfileSettingsState
import com.growthday.navigation.LocalAuthNavController
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.isValidFullName
import com.growthday.views.modifiers.TextField
import com.growthday.views.modifiers.TextFieldModifiers.textFieldDefault
import com.growthday.views.modifiers.TextFieldType
import kotlinx.coroutines.launch

@Composable
fun ChangeNameScreen(
    viewModel: ProfileSettingsViewModel = hiltViewModel(),
) {
    val youNavController = LocalAuthNavController.current
    val state by viewModel.state.collectAsState()

    var name by remember { mutableStateOf("") }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    val context = LocalContext.current
    val scope = rememberCoroutineScope()

    LaunchedEffect(Unit) {
        viewModel.fetchUserProfile()
    }

    if ((state as? ProfileSettingsState.Data)?.hasUpdateName == true) {
        youNavController.popBackStack()
        SnackbarManager.show("Name changed successfully")
    }

    fun handleSave() {
        errorMessage = null
        val isValidFullName = isValidFullName(name)

        if (!isValidFullName) {
            errorMessage = context.getString(R.string.invalid_full_name)
            return
        }

        scope.launch {
            viewModel.onUpdateName(name)
        }
    }

    Scaffold(
        topBar = {
            ToolBar(
                isVisible = true,
                title = stringResource(R.string.full_name_label),
                onBackClick = { youNavController.popBackStack() },
                actions = {
                    ChangeFullNameActions(
                        buttonTitle = stringResource(id = R.string.save),
                        onClick = { handleSave() })
                }
            )
        }
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .padding(top = innerPadding.calculateTopPadding())
                .padding(horizontal = 16.dp)
                .fillMaxSize(),
            horizontalAlignment = Alignment.Start
        ) {
            TextField(
                modifier = Modifier.textFieldDefault(),
                type = TextFieldType.Default,
                value = name,
                isError = false,
                onValueChange = {
                    name = it
                    when {
                        isValidFullName(it) || it.isEmpty() -> errorMessage = null
                        !isValidFullName(it) -> errorMessage =
                            context.getString(R.string.error_invalid_full_name)
                    }
                },
            ) {
                Text(
                    stringResource(R.string.full_name_label),
                    style = typography(TextVariant.Body)
                )
            }

            Text(
                text = stringResource(R.string.change_name_message),
                color = MaterialTheme.colorScheme.tertiary,
                style = typography(textVariant = TextVariant.Caption),
            )

            Spacer(modifier = Modifier.height(8.dp))

            if (errorMessage != null) {
                Text(
                    text = errorMessage!!,
                    color = MaterialTheme.colorScheme.error,
                    style = MaterialTheme.typography.bodySmall
                )
            }
        }
    }
}

@Composable
private fun ChangeFullNameActions(buttonTitle: String, onClick: () -> Unit) {
    Button(
        onClick = {
            onClick()
        }
    ) {
        Text(buttonTitle)
    }
}
