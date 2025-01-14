package com.growthday.screens

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.wrapContentHeight
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.growthday.R
import com.growthday.enums.ParameterStoreKey
import com.growthday.models.SubscriptionStatus
import com.growthday.navigation.LocalAuthNavController
import com.growthday.navigation.LocalSubscriptionPlan
import com.growthday.navigation.Screen
import com.growthday.services.DataDogService
import com.growthday.services.StatsigService
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.PlayerAwareScaffold
import com.growthday.views.TopBar
import com.growthday.views.modifiers.Button
import com.growthday.views.modifiers.ButtonType

@Composable
fun BillingScreen() {
    val subscriptionPlan = LocalSubscriptionPlan.current
    val navController = LocalAuthNavController.current
    val name by subscriptionPlan.name.collectAsState()
    val subscriptionStatus by subscriptionPlan.status.collectAsState()

    LaunchedEffect(Unit) {
        subscriptionPlan.get()
    }

    PlayerAwareScaffold(
        topBar = {
            TopBar(
                titleResId = R.string.billing_membership,
                onBackTap = { navController.popBackStack() }
            )
        }
    ) { innerPadding ->
        Content(
            name = name,
            status = subscriptionStatus,
            modifier = Modifier
                .padding(top = innerPadding.calculateTopPadding() + 24.dp)
                .padding(horizontal = 16.dp)
                .fillMaxSize()
        )
    }
}

@Composable
private fun Content(
    name: String,
    status: SubscriptionStatus,
    modifier: Modifier = Modifier
) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.SpaceBetween,
        modifier = modifier
    ) {
        SubscriptionDetails(
            name = name,
            status = status
        )

        if (status == SubscriptionStatus.ACTIVE) {
            CancelSubscriptionButton()
        }
    }
}

@Composable
private fun SubscriptionDetails(
    name: String,
    status: SubscriptionStatus
) {
    Row(
        horizontalArrangement = Arrangement.SpaceBetween,
        modifier = Modifier
            .padding(bottom = 12.dp)
            .fillMaxWidth()
    ) {
        Column {
            Text(
                text = stringResource(R.string.plan_name),
                style = typography(textVariant = TextVariant.Heading5)
            )
            StatusLabel(status = status, name = name)
            Spacer(modifier = Modifier.padding(vertical = 10.dp))
            if (status == SubscriptionStatus.ACTIVE) {
                PlanDetailsButton()
            }
        }
        ActionButton(status = status)
    }
}

@Composable
private fun StatusLabel(
    status: SubscriptionStatus,
    name: String,
) {
    when (status) {
        SubscriptionStatus.ACTIVE -> {
            Text(
                name, modifier = Modifier
                    .wrapContentHeight()
            )
        }

        SubscriptionStatus.CANCELLED -> {
            Text(
                stringResource(R.string.cancelled), modifier = Modifier
                    .wrapContentHeight()
            )
        }

        SubscriptionStatus.EXPIRED -> {
            Text(
                stringResource(R.string.expired), modifier = Modifier
                    .wrapContentHeight()
            )
        }

        SubscriptionStatus.NONE -> {
            Text(
                name, modifier = Modifier
                    .wrapContentHeight()
            )
        }
    }
}

@Composable
private fun PlanDetailsButton() {
    val uriHandler = LocalUriHandler.current
    val subManagementUrl = rememberSubscriptionManagementUrl()

    Text(
        text = stringResource(R.string.view_additional_plan_details),
        style = typography(textVariant = TextVariant.Button),
        color = MaterialTheme.colorScheme.primary,
        modifier = Modifier.clickable {
            try {
                uriHandler.openUri(subManagementUrl)
            } catch (e: Exception) {
                DataDogService.logException(
                    message = "BillingScreen - View Plan Details - Invalid Management URL provided",
                    throwable = e
                )
            }
        }
    )
}

@Composable
private fun ActionButton(
    status: SubscriptionStatus,
    modifier: Modifier = Modifier
) {
    val uriHandler = LocalUriHandler.current
    val navController = LocalAuthNavController.current
    val subManagementUrl = rememberSubscriptionManagementUrl()

    val buttonText = when (status) {
        SubscriptionStatus.ACTIVE -> stringResource(R.string.manage)
        SubscriptionStatus.CANCELLED,
        SubscriptionStatus.EXPIRED -> stringResource(R.string.renew)

        SubscriptionStatus.NONE -> stringResource(R.string.subscribe)
    }

    Button(
        modifier = modifier,
        type = ButtonType.Ghost,
        onClick = when {
            status == SubscriptionStatus.ACTIVE -> {
                {
                    try {
                        uriHandler.openUri(subManagementUrl)
                    } catch (e: Exception) {
                        DataDogService.logException(
                            message = "BillingScreen - Manage Subscription - Invalid Management URL provided",
                            throwable = e
                        )
                    }
                }
            }

            else -> {
                { navController.navigate(Screen.Paywall.route) }
            }
        }
    ) {
        Text(
            text = buttonText,
            style = typography(textVariant = TextVariant.Button)
        )
    }
}

@Composable
private fun CancelSubscriptionButton() {
    val uriHandler = LocalUriHandler.current
    val subManagementUrl = rememberSubscriptionManagementUrl()
    Row(
        Modifier.padding(bottom = 12.dp)
    ) {
        Button(
            modifier = Modifier,
            type = ButtonType.Ghost,
            onClick = {
                try {
                    uriHandler.openUri(subManagementUrl)
                } catch (e: Exception) {
                    DataDogService.logException(
                        message = "BillingScreen - Cancel Subscription - Invalid Management URL provided",
                        throwable = e
                    )
                }
            }
        ) {
            Text(
                stringResource(R.string.cancel_subscription),
                color = Color.Red,
                style = typography(textVariant = TextVariant.Button)
            )
        }
    }
}

@Composable
private fun rememberSubscriptionManagementUrl(): String {
    val subscriptionPlan = LocalSubscriptionPlan.current
    val customerInfo by subscriptionPlan.customerInfo.collectAsState()
    val webManagementUrl =
        StatsigService.getString(ParameterStoreKey.WEB_SUBSCRIPTION_MANAGEMENT_URL)
    return remember(customerInfo) {
        customerInfo?.managementURL?.toString() ?: webManagementUrl
    }
}
