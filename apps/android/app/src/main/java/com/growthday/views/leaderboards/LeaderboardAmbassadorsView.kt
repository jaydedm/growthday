package com.growthday.views.leaderboards

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.wrapContentWidth
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.Icon
import androidx.compose.material.Text
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.ReferralEarningsSummary
import com.amplifyframework.datastore.generated.model.ReferralProfile
import com.growthday.R
import com.growthday.enums.LeaderboardType
import com.growthday.extensions.handleNavigation
import com.growthday.models.state.LeaderboardState
import com.growthday.models.state.Leaderboards
import com.growthday.models.state.ReferralInfoState
import com.growthday.navigation.LocalAuthNavController
import com.growthday.navigation.Screen
import com.growthday.screens.LocalLeaderboardViewModelProvider
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.modifiers.Button
import com.growthday.views.modifiers.ButtonType
import com.growthday.views.modifiers.TextField
import com.growthday.views.modifiers.TextFieldType
import java.text.SimpleDateFormat
import java.util.Locale

@Composable
fun LeaderboardAmbassadorsView(
) {
    val navController = LocalAuthNavController.current
    val previousBackStackEntry = navController.previousBackStackEntry
    val previousRoute = previousBackStackEntry?.destination?.route
    val viewModel = LocalLeaderboardViewModelProvider.current
    val state by viewModel.state.collectAsState()
    val leaderboardState = (state as? LeaderboardState.Data)?.leaderboards
    val referralInfo by viewModel.referralInfo.collectAsState()
    val referralsLeaderboard = (leaderboardState as? Leaderboards.Data)?.referralsLeaderboard

    Box(modifier = Modifier.fillMaxSize()) {
        LazyColumn(
            horizontalAlignment = Alignment.Start,
            verticalArrangement = Arrangement.Top,
            modifier = Modifier.align(Alignment.TopCenter)
        ) {
            item {
                Spacer(modifier = Modifier.padding(vertical = 14.dp))
                Text(
                    text = stringResource(R.string.referral_leaderboard_header),
                    modifier = Modifier.padding(horizontal = 24.dp),
                    style = typography(TextVariant.BodySmall),
                    color = MaterialTheme.colorScheme.onSurface,
                    textAlign = TextAlign.Left
                )
            }

            (referralInfo as? ReferralInfoState.Data)?.let {
                it.referralProfile?.let { profile ->
                    item {
                        Spacer(modifier = Modifier.padding(vertical = 12.dp))
                        AmbassadorLink(profile)
                    }

                    if (it.referralProfile.paypalEmail == null) {
                        item {
                            Spacer(modifier = Modifier.padding(vertical = 12.dp))
                            PaypalEmailInput(profile)
                        }
                    }
                }

                item {
                    Spacer(modifier = Modifier.padding(vertical = 8.dp))
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween,
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 24.dp)
                    ) {
                        Text(
                            text = stringResource(R.string.this_month),
                            style = typography(TextVariant.Heading4).copy(fontWeight = FontWeight.Bold),
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            modifier = Modifier.clickable {
                                if (previousRoute != Screen.ReferralProgram.route) {
                                    navController.handleNavigation(Screen.ReferralProgram.route)
                                } else {
                                    navController.popBackStack()
                                }
                            }
                        ) {
                            Text(
                                text = stringResource(R.string.guidelines_and_stats),
                                style = typography(TextVariant.Body),
                                color = MaterialTheme.colorScheme.primary
                            )
                            Icon(
                                imageVector = Icons.AutoMirrored.Filled.ArrowForward,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.primary
                            )
                        }
                    }
                }


                it.referralEarningsSummary?.let {
                    item {
                        Spacer(modifier = Modifier.padding(vertical = 12.dp))
                        ReferralEarnings(it)
                    }
                }
            }

            item {
                Spacer(modifier = Modifier.padding(vertical = 12.dp))
                LeaderboardListHeader(
                    leaderboardType = LeaderboardType.AMBASSADORS,
                    showMonthHeader = false
                )
            }

            referralsLeaderboard?.let {
                leaderboardItems(
                    state = it,
                    leaderboardType = LeaderboardType.AMBASSADORS,
                    fetchMoreItems = {
                        viewModel.loadMoreCoinsLeaderboards()
                    }
                ) { rank, leaderboard, _, backgroundColor ->
                    LeaderboardListItem(
                        rank = rank,
                        name = leaderboard.profile!!.displayName,
                        backgroundColor = backgroundColor,
                    )
                }
            }
        }
    }
}

@Composable
private fun AmbassadorLink(profile: ReferralProfile) {
    val referralLink = "https://app.growthday.com/signup/referral/${profile.referralCode ?: ""}"

    Row(
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 24.dp)
    ) {
        AmbassadorLinkSurface(
            referralLink = referralLink,
            modifier = Modifier.weight(1f, fill = true)
        )
        AmbassadorLinkButton(
            referralLink = referralLink,
            modifier = Modifier.wrapContentWidth()
        )
    }
}

@Composable
private fun AmbassadorLinkSurface(
    referralLink: String,
    modifier: Modifier = Modifier
) {
    Surface(
        color = MaterialTheme.colorScheme.background,
        shadowElevation = 2.dp,
        shape = RoundedCornerShape(8.dp),
        modifier = modifier
    ) {
        Column(
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.Start,
            modifier = Modifier.padding(14.dp)
        ) {
            Text(
                text = stringResource(R.string.ambassadors_link),
                style = typography(TextVariant.BodySmall).copy(fontWeight = FontWeight.Bold),
                color = MaterialTheme.colorScheme.onSurface
            )
            Spacer(modifier = Modifier.padding(vertical = 4.dp))
            Text(
                text = referralLink,
                style = typography(TextVariant.BodySmall),
                color = MaterialTheme.colorScheme.onSurfaceVariant,  // textSecondary
                overflow = TextOverflow.Ellipsis,
                maxLines = 1,
                softWrap = false
            )
        }
    }
}

@Composable
private fun ReferralEarnings(referralEarningsSummary: ReferralEarningsSummary) {
    Column(
        verticalArrangement = Arrangement.spacedBy(24.dp),
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 24.dp)
    ) {
        Row(
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            StatBox(
                value = referralEarningsSummary.totalVisitorCount.toString(),
                label = stringResource(R.string.clicks),
                modifier = Modifier.weight(1f)
            )
            StatBox(
                value = referralEarningsSummary.totalLeadsCount.toString(),
                label = stringResource(R.string.leads),
                modifier = Modifier.weight(1f)
            )
        }
        Row(
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            StatBox(
                value = referralEarningsSummary.totalCustomerCount.toString(),
                label = stringResource(R.string.paid_subscribers),
                modifier = Modifier.weight(1f)
            )
            StatBox(
                value = "$${referralEarningsSummary.currentMonthEarnings}",
                label = stringResource(R.string.next_payday),
                modifier = Modifier.weight(1f)
            )
        }

        referralEarningsSummary.nextPayDay?.let {
            val sdf = SimpleDateFormat("dd MMMM", Locale.getDefault())

            StatBox(
                value = sdf.format(it.toDate()),
                label = stringResource(R.string.next_payday),
                modifier = Modifier.fillMaxWidth()
            )
        }
    }
}

@Composable
// TODO Make sure learn shelf order matches web
private fun AmbassadorLinkButton(
    referralLink: String,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    Button(
        type = ButtonType.Primary,
        onClick = {
            val clipboard = context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
            val clip = ClipData.newPlainText(
                "Referral Link",
                referralLink
            )
            clipboard.setPrimaryClip(clip)
        },
        modifier = modifier
    ) {
        Text(
            text = stringResource(R.string.copy_link),
            color = MaterialTheme.colorScheme.onPrimary
        )
    }
}

@Composable
private fun PaypalEmailInput(
    profile: ReferralProfile
) {
    val viewModel = LocalLeaderboardViewModelProvider.current
    var input by remember { mutableStateOf("") }

    Row(
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 24.dp)
    ) {
        TextField(
            value = input,
            onValueChange = { input = it },
            modifier = Modifier.weight(1f, fill = true),
            type = TextFieldType.Default
        ) {
            Text(
                text = stringResource(R.string.enter_paypal_email_address),
                color = MaterialTheme.colorScheme.onSurface
            )
        }
        Button(
            type = ButtonType.Primary,
            onClick = {
                viewModel.upsertReferralProfile(input, profile.referralCode)
            },
            modifier = Modifier.wrapContentWidth()
        ) {
            Text(
                text = stringResource(R.string.submit),
                color = MaterialTheme.colorScheme.onPrimary
            )
        }
    }
}

@Composable
private fun StatBox(
    value: String,
    label: String,
    modifier: Modifier = Modifier
) {
    Surface(
        color = MaterialTheme.colorScheme.background,
        shadowElevation = 2.dp,
        shape = RoundedCornerShape(8.dp),
        modifier = modifier
    ) {
        Column(
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.Start,
            modifier = Modifier.padding(14.dp)
        ) {
            Text(
                text = value,
                style = typography(TextVariant.Heading3),
                color = MaterialTheme.colorScheme.onSurface,
            )
            Spacer(modifier = Modifier.padding(vertical = 4.dp))
            Text(
                text = label,
                style = typography(TextVariant.BodySmall).copy(fontWeight = FontWeight.Bold),
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
    }
}
