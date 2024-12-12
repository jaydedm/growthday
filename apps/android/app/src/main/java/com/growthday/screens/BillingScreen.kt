package com.growthday.screens

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.wrapContentHeight
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.unit.dp
import com.growthday.LocalAuthSession
import com.growthday.R
import com.growthday.models.SubscriptionStatus
import com.growthday.navigation.LocalAuthNavController
import com.growthday.navigation.LocalSubscriptionPlan
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.TopBar
import com.growthday.views.modifiers.Button
import com.growthday.views.modifiers.ButtonType
import com.growthday.views.player.MediaPlayerUIState

@Composable
fun BillingScreen() {
    val authSessionModel = LocalAuthSession.current
    val navController = LocalAuthNavController.current
    val subscriptionPlan = LocalSubscriptionPlan.current
    val uriHandler = LocalUriHandler.current
    val mediaPlayerContainerHeight by MediaPlayerUIState.playerContainerHeight.observeAsState(0.dp)

    var name = subscriptionPlan.name.collectAsState()
    var subscriptionStatus = subscriptionPlan.status.collectAsState()

    Scaffold(
        topBar = {
            TopBar(
                titleResId = R.string.billing_membership,
                onBackTap = {
                    navController.popBackStack()
                }
            )
        },
        modifier = Modifier.padding(bottom = mediaPlayerContainerHeight)
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .padding(top = innerPadding.calculateTopPadding() + 24.dp)
                .padding(horizontal = 16.dp)
                .fillMaxSize()
        ) {
            Row(
                Modifier
                    .padding(bottom = 12.dp)
                    .fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier
                        .weight(0.7f)
                        .fillMaxWidth()
                ) {
                    Text("Plan Name", style = typography(textVariant = TextVariant.Heading5))

                    when (subscriptionStatus.value) {
                        SubscriptionStatus.ACTIVE -> {
                            Text(
                                name.value, modifier = Modifier
                                    .fillMaxWidth()
                                    .wrapContentHeight()
                            )
                        }

                        SubscriptionStatus.CANCELLED -> {
                            Text(
                                "Cancelled", modifier = Modifier
                                    .fillMaxWidth()
                                    .wrapContentHeight()
                            )
                        }

                        SubscriptionStatus.EXPIRED -> {
                            Text(
                                "Expired", modifier = Modifier
                                    .fillMaxWidth()
                                    .wrapContentHeight()
                            )
                        }

                        SubscriptionStatus.NONE -> {
                            Text(
                                name.value, modifier = Modifier
                                    .fillMaxWidth()
                                    .wrapContentHeight()
                            )
                        }
                    }
                }

                Spacer(Modifier)

                if (subscriptionPlan.isExternallyManaged() && subscriptionStatus.value == SubscriptionStatus.ACTIVE) {
                    Button(
                        modifier = Modifier
                            .weight(0.3f),
                        type = ButtonType.Ghost,
                        onClick = {
                            // Navigate to the web link
                            val url = authSessionModel.setWebSubscriptionManagemetnUrl()
                            uriHandler.openUri(url)
                        }
                    ) {
                        Text("Manage", style = typography(textVariant = TextVariant.Button))
                    }
                } else {
                    Button(
                        modifier = Modifier
                            .weight(0.3f),
                        type = ButtonType.Ghost,
                        onClick = {
                            navController.navigate("paywall")
                        }
                    ) {
                        when (subscriptionStatus.value) {
                            SubscriptionStatus.ACTIVE -> Text(
                                "Manage",
                                style = typography(textVariant = TextVariant.Button)
                            )

                            SubscriptionStatus.CANCELLED -> Text(
                                "Renew",
                                style = typography(textVariant = TextVariant.Button)
                            )

                            SubscriptionStatus.EXPIRED -> Text(
                                "Renew",
                                style = typography(textVariant = TextVariant.Button)
                            )

                            SubscriptionStatus.NONE -> Text(
                                "Subscribe",
                                style = typography(textVariant = TextVariant.Button)
                            )
                        }
                    }
                }
            }

            if (subscriptionStatus.value == SubscriptionStatus.ACTIVE) {
                Button(
                    modifier = Modifier
                        .weight(0.3f),
                    type = ButtonType.Ghost,
                    onClick = {
                        uriHandler.openUri(subscriptionPlan.customerInfo.value?.managementURL.toString())
                    }
                ) {
                    Text(
                        "View additional plan details",
                        style = typography(textVariant = TextVariant.Button)
                    )
                }
            }

            Spacer(Modifier.weight(1f))

            Row(
                Modifier.padding(bottom = 12.dp)
            ) {
                Spacer(Modifier.weight(1f))
                Button(
                    modifier = Modifier,
                    type = ButtonType.Ghost,
                    onClick = {
                        uriHandler.openUri(subscriptionPlan.customerInfo.value?.managementURL.toString())
                    }
                ) {
                    Text(
                        "Cancel Subscription",
                        color = Color.Red,
                        style = typography(textVariant = TextVariant.Button)
                    )
                }
                Spacer(Modifier.weight(1f))
            }
        }
    }
}
