package com.growthday.views.referral

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.ReferralProfile
import com.growthday.R
import com.growthday.extensions.handleNavigation
import com.growthday.navigation.LocalAuthNavController
import com.growthday.navigation.Screen
import com.growthday.services.api.requests.ReferralRequests
import com.growthday.views.modifiers.Button
import com.growthday.views.modifiers.ButtonModifiers.buttonDefault
import com.growthday.views.modifiers.ButtonType
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.launch

@Composable
fun ReferralSummary() {
    val navController = LocalAuthNavController.current
    val previousBackStackEntry = navController.previousBackStackEntry
    val previousRoute = previousBackStackEntry?.destination?.route
    var paypalEmail by remember { mutableStateOf("") }
    var referralCode by remember { mutableStateOf("") }
    var isUpdatingEmail by remember { mutableStateOf(false) }
    var isUpdatingReferralCode by remember { mutableStateOf(false) }
    var initialPaypalEmail by remember { mutableStateOf("") }
    val coroutineScope = rememberCoroutineScope()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.surfaceContainerLow)
            .verticalScroll(rememberScrollState())
            .padding(vertical = 16.dp)
    ) {

        Button(modifier = Modifier
            .padding(vertical = 0.dp)
            .buttonDefault()
            .fillMaxWidth(),
            type = ButtonType.Primary,
            onClick = {
                if (previousRoute != Screen.Leaderboards.route) {
                    navController.handleNavigation(Screen.Leaderboards.route)
                } else {
                    navController.popBackStack()
                }
            }) {
            Text(stringResource(R.string.visit_leaderboard))
        }

        ReferralHeader()

        ReferralStep1(
            paypalEmail = paypalEmail,
            initialPaypalEmail = initialPaypalEmail,
            isUpdating = isUpdatingEmail,
            onPaypalEmailChange = { paypalEmail = it },
            onUpdateClick = {
                handleUpdate(
                    isUpdatingFlag = { isUpdatingEmail = it },
                    action = {
                        updatePaypalEmail(paypalEmail, referralCode)
                        initialPaypalEmail = paypalEmail
                    },
                    coroutineScope = coroutineScope
                )
            }
        )

        if (paypalEmail.isNotEmpty()) {
            ReferralStep2(
                referralCode = referralCode,
                isUpdating = isUpdatingReferralCode,
                onReferralCodeChange = { referralCode = it },
                onSaveReferralCode = {
                    handleUpdate(
                        isUpdatingFlag = { isUpdatingReferralCode = it },
                        action = { updateReferralCode(paypalEmail, it) },
                        coroutineScope = coroutineScope
                    )
                }
            )
        }

        if (paypalEmail.isNotEmpty() && referralCode.isNotEmpty()) {
            ReferralStep3(referralCode = referralCode)
        }

        ReferralStep4()
    }

    LaunchedEffect(Unit) {
        coroutineScope.launch {
            loadReferralProfile { profile ->
                paypalEmail = profile.paypalEmail ?: ""
                referralCode = profile.referralCode
                initialPaypalEmail = profile.paypalEmail ?: ""
            }
        }
    }
}

private suspend fun loadReferralProfile(onProfileLoaded: (ReferralProfile) -> Unit) {
    ReferralRequests.getProfile()?.let { onProfileLoaded(it) }
}

private suspend fun updatePaypalEmail(paypalEmail: String, referralCode: String) {
    val profile = ReferralRequests.getProfile()
    if (profile?.paypalEmail.isNullOrEmpty()) {
        ReferralRequests.joinProgram(paypalEmail)
    } else {
        ReferralRequests.updateProfile(paypalEmail, referralCode)
    }
}

private suspend fun updateReferralCode(paypalEmail: String, referralCode: String) {
    ReferralRequests.updateProfile(paypalEmail, referralCode)
}

private fun handleUpdate(
    isUpdatingFlag: (Boolean) -> Unit,
    action: suspend () -> Unit,
    coroutineScope: CoroutineScope
) {
    coroutineScope.launch {
        isUpdatingFlag(true)
        try {
            action()
        } catch (e: Exception) {
            println(e)
        } finally {
            isUpdatingFlag(false)
        }
    }
}

@Preview(showBackground = true)
@Composable
fun ReferralSummaryPreview() {
    ReferralSummary()
}
