package com.growthday.screens.onboarding

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import com.growthday.LocalAuthSession
import com.growthday.R
import com.growthday.services.analytics.AnalyticsService
import com.growthday.services.analytics.Click
import com.growthday.services.analytics.ElementType
import com.growthday.styles.DayBreak
import com.growthday.styles.Neutral200_Dark
import com.growthday.styles.Neutral600
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.Identifiers
import com.growthday.utils.isValidPhoneNumber
import com.hbb20.CountryCodePicker

@Composable
fun ProfileCompletionScreen(navigate: (Triple<String, String, String>) -> Unit) {
    val authSession = LocalAuthSession.current
    val authUserFirstName = authSession.firstName.value
    val authUserLastName = authSession.lastName.value
    val authUserPhone = authSession.phone.value
    var firstName by remember { mutableStateOf(authUserFirstName?: "") }
    var lastName by remember { mutableStateOf(authUserLastName ?: "") }
    var phoneNumber by remember { mutableStateOf(authUserPhone ?: "") }
    var countryCode by remember { mutableStateOf("+1") }
    var regionCode by remember { mutableStateOf("US") }
    var firstNameError by remember { mutableStateOf(false) }
    var lastNameError by remember { mutableStateOf(false) }
    var phoneError by remember { mutableStateOf(false) }
    val phoneWithCode = "$countryCode$phoneNumber"
    var showValidationErrors by remember { mutableStateOf(false) }

    LaunchedEffect(Unit) {
        AnalyticsService.screen(Identifiers.Screens.Onboarding.profileCompletePage)
    }

    fun validateInputs(): Boolean {
        var isValid = true
        firstNameError = firstName.isBlank()
        lastNameError = lastName.isBlank()
        phoneError = !isValidPhoneNumber(phoneWithCode, regionCode)

        if (firstNameError || lastNameError || phoneError) {
            isValid = false
        }
        return isValid
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Brush.verticalGradient(listOf(Color(0xFFFDDEC0), Color.White)))
            .verticalScroll(rememberScrollState())
            .imePadding()
    ) {
        Box(modifier = Modifier.fillMaxWidth()) {
            Image(
                painter = painterResource(id = R.drawable.profile_background),
                contentDescription = null,
                contentScale = ContentScale.Crop,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(310.dp)
            )

            Column(modifier = Modifier.fillMaxWidth()) {
                Spacer(modifier = Modifier.height(100.dp))

                Box(
                    modifier = Modifier.fillMaxWidth(),
                    contentAlignment = Alignment.Center,
                ) {
                    Text(
                        text = stringResource(R.string.profile_completion_message),
                        style = typography(TextVariant.Heading1),
                        textAlign = TextAlign.Center,
                        color = Color.Black,
                    )
                }

                Column(modifier = Modifier.padding(24.dp)) {
                    OutlinedTextField(
                        value = firstName,
                        onValueChange = {
                            AnalyticsService.track(
                                Click(
                                    name = "First Name",
                                    type = ElementType.TEXT,
                                    elementId = Identifiers.Screens.Onboarding.firstNameField,
                                    parentId = Identifiers.Screens.Onboarding.profileCompletePage
                                )
                            )
                            firstNameError = false
                            firstName = it
                        },
                        placeholder = {
                            Text(
                                text = stringResource(id = R.string.first_name_required),
                                style = typography(TextVariant.BodySmall),
                                color = Neutral200_Dark
                            )
                        },
                        isError = showValidationErrors && firstNameError,
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 12.dp),
                        singleLine = true,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Text),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedContainerColor = MaterialTheme.colorScheme.onSecondary,
                            unfocusedContainerColor = MaterialTheme.colorScheme.onSecondary,
                            errorContainerColor = MaterialTheme.colorScheme.onSecondary,
                            focusedTextColor = Neutral200_Dark,
                            unfocusedTextColor = Neutral200_Dark,
                            focusedBorderColor = Color(0xFFFF770E),
                            unfocusedBorderColor = Neutral600,
                        )
                    )

                    if (showValidationErrors && firstNameError) {
                        Text(
                            text = stringResource(R.string.first_name_required_error),
                            color = Color.Red,
                            style = MaterialTheme.typography.bodySmall
                        )
                    }

                    OutlinedTextField(
                        value = lastName,
                        onValueChange = {
                            AnalyticsService.track(
                                Click(
                                    name = "Last Name",
                                    type = ElementType.TEXT,
                                    elementId = Identifiers.Screens.Onboarding.lastNameField,
                                    parentId = Identifiers.Screens.Onboarding.profileCompletePage
                                )
                            )
                            lastNameError = false
                            lastName = it
                        },
                        placeholder = {
                            Text(
                                text = stringResource(id = R.string.last_name_required),
                                style = typography(TextVariant.BodySmall),
                                color = Neutral200_Dark
                            )
                        },
                        isError = showValidationErrors && lastNameError,
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 12.dp),
                        singleLine = true,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Text),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedContainerColor = MaterialTheme.colorScheme.onSecondary,
                            unfocusedContainerColor = MaterialTheme.colorScheme.onSecondary,
                            errorContainerColor = MaterialTheme.colorScheme.onSecondary,
                            focusedTextColor = Neutral200_Dark,
                            unfocusedTextColor = Neutral200_Dark,
                            focusedBorderColor = Color(0xFFFF770E),
                            unfocusedBorderColor = Neutral600
                        )
                    )

                    if (showValidationErrors && lastNameError) {
                        Text(
                            text = stringResource(R.string.last_name_required_error),
                            color = Color.Red,
                            style = MaterialTheme.typography.bodySmall
                        )
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    OutlinedTextField(
                        value = phoneNumber,
                        onValueChange = {
                            AnalyticsService.track(
                                Click(
                                    name = "Phone Number",
                                    type = ElementType.TEXT,
                                    elementId = Identifiers.Screens.Onboarding.phoneNumberField,
                                    parentId = Identifiers.Screens.Onboarding.profileCompletePage
                                )
                            )
                            phoneError = false
                            phoneNumber = it.filter { char -> char.isDigit() }
                        },
                        placeholder = {
                            Text(
                                text = "${stringResource(R.string.phone_number)}*",
                                style = typography(TextVariant.BodySmall),
                                color = Neutral200_Dark
                            )
                        },
                        prefix = {
                            AndroidView(
                                factory = { context ->
                                    CountryCodePicker(context).apply {
                                        showFullName(false)
                                        showCloseIcon(true)
                                        setCountryForNameCode("US")
                                        setContentColor(Color.Black.toArgb())
                                        setArrowColor(Color.Black.toArgb())
                                        countryCode = selectedCountryCodeWithPlus
                                        regionCode = selectedCountryNameCode
                                        setOnCountryChangeListener {
                                            countryCode = selectedCountryCodeWithPlus
                                            regionCode = selectedCountryNameCode
                                        }
                                    }
                                },
                                modifier = Modifier.padding(end = 8.dp)
                            )
                        },
                        isError = showValidationErrors && phoneError,
                        modifier = Modifier.fillMaxWidth(),
                        singleLine = true,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedContainerColor = MaterialTheme.colorScheme.onSecondary,
                            unfocusedContainerColor = MaterialTheme.colorScheme.onSecondary,
                            errorContainerColor = MaterialTheme.colorScheme.onSecondary,
                            focusedTextColor = Neutral200_Dark,
                            unfocusedTextColor = Neutral200_Dark,
                            focusedBorderColor = Color(0xFFFF770E),
                            unfocusedBorderColor = Neutral600
                        )
                    )

                    if (showValidationErrors && phoneError) {
                        Spacer(modifier = Modifier.height(12.dp))
                        Text(
                            text = stringResource(R.string.please_enter_valid_error),
                            color = Color.Red,
                            style = MaterialTheme.typography.bodySmall
                        )
                    }

                    Button(
                        onClick = {
                            showValidationErrors = true
                            if (validateInputs()) {
                                AnalyticsService.track(
                                    Click(
                                        name = "Submit",
                                        type = ElementType.BUTTON,
                                        elementId = Identifiers.Screens.Onboarding.profileCompleteSubmitButton,
                                        parentId = Identifiers.Screens.Onboarding.upsellValuePage
                                    )
                                )
                                navigate(Triple(firstName, lastName, phoneWithCode))
                            }
                        },
                        modifier = Modifier
                            .padding(vertical = 24.dp)
                            .fillMaxWidth()
                            .height(46.dp),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = DayBreak,
                            disabledContainerColor = DayBreak.copy(alpha = 0.5f)
                        )
                    ) {
                        Text(
                            text = stringResource(R.string.complete_profile),
                            style = typography(TextVariant.ButtonSmall),
                            color = Color.White
                        )
                    }
                }

            }
        }

    }
}

@Preview(showBackground = true)
@Composable
fun ProfileCompletionScreenPreview() {
    ProfileCompletionScreen(navigate = {})
}
