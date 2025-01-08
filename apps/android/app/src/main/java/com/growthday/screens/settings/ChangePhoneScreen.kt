package com.growthday.screens.settings

import ToolBar
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import com.amplifyframework.auth.result.step.AuthUpdateAttributeStep
import com.growthday.LocalAuthSession
import com.growthday.R
import com.growthday.models.SnackbarManager
import com.growthday.navigation.LocalAuthNavController
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.isValidPhoneNumber
import com.hbb20.CountryCodePicker
import kotlinx.coroutines.launch

@Composable
fun ChangePhoneScreen() {
    val youNavController = LocalAuthNavController.current
    val authSession = LocalAuthSession.current
    val phoneRegionCode = authSession.phoneRegionCode
    var phoneNumber by remember { mutableStateOf("") }
    var countryCode by remember { mutableStateOf("") }
    var regionCode by remember { mutableStateOf("") }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    val scope = rememberCoroutineScope()
    val successMessage = stringResource(id = R.string.phone_number_updated_successfully)
    val invalidMessage = stringResource(id = R.string.invalid_phone_number)
    val isDarkMode = isSystemInDarkTheme()
    val countryPickerColor = MaterialTheme.colorScheme.onSurface.toArgb()
    val countryTextColor = if (isDarkMode) Color.White else Color.Black
    val phoneWithCountryCode = "$countryCode$phoneNumber"
    val initialRegionCode = phoneRegionCode.value ?: "US"

    suspend fun savePhoneNumber() {
        val response = authSession.updatePhoneNumber(phoneWithCountryCode)
        if (response.nextStep.updateAttributeStep == AuthUpdateAttributeStep.DONE) {
            authSession.phone.postValue(phoneWithCountryCode)
            phoneRegionCode.postValue(regionCode)
            youNavController.popBackStack()
            SnackbarManager.show(successMessage)
        }
    }

    fun handleSave() {
        errorMessage = null

        if (!isValidPhoneNumber(phoneWithCountryCode, regionCode)) {
            errorMessage = invalidMessage
            return
        }

        scope.launch {
            savePhoneNumber()
        }
    }

    Scaffold(
        topBar = {
            ToolBar(
                isVisible = true,
                title = stringResource(R.string.phone_label),
                onBackClick = { youNavController.popBackStack() },
                actions = {
                    ChangePhoneActions(
                        buttonTitle = stringResource(id = R.string.save),
                        onClick = { handleSave() }
                    )
                }
            )
        }
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .padding(top = innerPadding.calculateTopPadding())
                .padding(horizontal = 16.dp)
                .fillMaxSize(),
            verticalArrangement = Arrangement.Top,
            horizontalAlignment = Alignment.Start
        ) {
            Spacer(modifier = Modifier.height(8.dp))

            OutlinedTextField(
                value = phoneNumber,
                onValueChange = {
                    phoneNumber = it.filter { char -> char.isDigit() }.take(15)
                },
                label = {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        AndroidView(
                            factory = { context ->
                                CountryCodePicker(context).apply {
                                    showFullName(false)
                                    showCloseIcon(true)
                                    setCountryForNameCode(initialRegionCode)
                                    setContentColor(countryPickerColor)
                                    setArrowColor(countryPickerColor)
                                    setDialogSearchEditTextTintColor(countryTextColor.toArgb())
                                    setDialogTextColor(countryTextColor.toArgb())
                                    countryCode = selectedCountryCodeWithPlus
                                    regionCode = selectedCountryNameCode
                                    setOnCountryChangeListener {
                                        countryCode = selectedCountryCodeWithPlus
                                        regionCode = selectedCountryNameCode
                                    }
                                }
                            },
                        )
                        Text(text = stringResource(R.string.phone_number))
                    }
                },
                modifier = Modifier.fillMaxWidth(),
                singleLine = true,
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number)
            )

            Spacer(modifier = Modifier.height(8.dp))

            Text(
                text = stringResource(R.string.change_phone_message),
                style = typography(textVariant = TextVariant.Caption),
                color = MaterialTheme.colorScheme.tertiary,
            )

            Spacer(modifier = Modifier.height(8.dp))

            if (errorMessage != null) {
                Text(
                    text = errorMessage!!,
                    color = MaterialTheme.colorScheme.error,
                    style = MaterialTheme.typography.bodySmall,
                    modifier = Modifier.padding(top = 8.dp)
                )
            }
        }
    }
}

@Composable
private fun ChangePhoneActions(buttonTitle: String, onClick: () -> Unit) {
    Button(
        onClick = { onClick() }
    ) {
        Text(buttonTitle)
    }
}
