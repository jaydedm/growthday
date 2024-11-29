package com.growthday.screens.settings

import ToolBar
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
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
import com.amplifyframework.auth.result.step.AuthUpdateAttributeStep
import com.growthday.LocalAuthSession
import com.growthday.R
import com.growthday.models.SnackbarManager
import com.growthday.navigation.LocalAuthNavController
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.isValidZipCode
import com.growthday.views.modifiers.TextField
import com.growthday.views.modifiers.TextFieldModifiers.textFieldDefault
import com.growthday.views.modifiers.TextFieldType
import kotlinx.coroutines.launch

@Composable
fun ChangeZipCodeScreen() {
    val youNavController = LocalAuthNavController.current
    val authSession = LocalAuthSession.current
    var zipcode by remember { mutableStateOf("") }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val successMessage = stringResource(id = R.string.zip_code_changed_successfully)
    val invalidMessage = stringResource(id = R.string.please_enter_a_valid_zip_code)

    suspend fun saveZipCode() {
        val response = authSession.updateZipCode(zipcode)
        if (response.nextStep.updateAttributeStep == AuthUpdateAttributeStep.DONE) {
            authSession.zipCode.postValue(zipcode)
            youNavController.popBackStack()
            SnackbarManager.show(successMessage)
        }
    }

    fun handleSave() {
        errorMessage = null
        val isValidZipCode = isValidZipCode(zipcode)

        if (!isValidZipCode) {
            errorMessage = invalidMessage
            return
        }

        scope.launch {
            saveZipCode()
        }
    }

    Scaffold(
        topBar = {
            ToolBar(
                isVisible = true,
                title = stringResource(R.string.zip_code_label),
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
                modifier = Modifier
                    .textFieldDefault(),
                type = TextFieldType.Default,
                value = zipcode,
                isError = false,
                onValueChange = {
                    zipcode = it
                    when {
                        isValidZipCode(it) || it.isEmpty() -> errorMessage = null
                        !isValidZipCode(it) -> errorMessage =
                            context.getString(R.string.error_invalid_zip_code)
                    }
                },
            ) {
                Text(
                    stringResource(R.string.zip_code_label),
                    style = typography(TextVariant.Body)
                )
            }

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
