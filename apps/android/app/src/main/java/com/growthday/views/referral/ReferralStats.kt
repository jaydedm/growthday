package com.growthday.views.referral

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ElevatedCard
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.ReferralEarningsSummary
import com.amplifyframework.datastore.generated.model.ReferralTransactionDetail
import com.growthday.R
import com.growthday.services.api.requests.ReferralRequests
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.Locale

@Composable
fun ReferralStats() {
    var earningsSummary by remember { mutableStateOf<ReferralEarningsSummary?>(null) }
    var isLoading by remember { mutableStateOf(true) }
    val coroutineScope = rememberCoroutineScope()

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.surfaceContainerLow)
            .padding(16.dp)
    ) {
        when {
            isLoading -> {
                CircularProgressIndicator(
                    modifier = Modifier.align(Alignment.Center)
                )
            }
            earningsSummary != null -> {
                LazyColumn(
                    modifier = Modifier.fillMaxSize()
                ) {
                    item { SummaryView(summary = earningsSummary!!) }
                }
            }
            else -> {
                EmptyStateView()
            }
        }
    }

    LaunchedEffect(Unit) {
        coroutineScope.launch {
            earningsSummary = ReferralRequests.getEarningsSummary()
            isLoading = false
        }
    }
}

@Composable
fun SummaryView(summary: ReferralEarningsSummary) {
    val nextDateformatter = remember { SimpleDateFormat("dd MMM", Locale.getDefault()) }
    val monthFormatter = remember { SimpleDateFormat("MMM yy", Locale.getDefault()) }

    Column(
        modifier = Modifier
            .fillMaxWidth()
    ) {
        StatsSection(
            header = stringResource(id = R.string.track_signups_and_paid),
            stats = listOf(
                stringResource(id = R.string.this_month_rewards) to formatCurrency(summary.currentMonthEarnings.toDouble()),
                stringResource(id = R.string.next_payout) to nextDateformatter.format(summary.nextPayDay.toDate()),
                stringResource(id = R.string.total_rewards_paid) to formatCurrency(summary.totalEarningsPaid),
                stringResource(id = R.string.clicks) to (summary.transactions.lastOrNull()?.customerCount?.toString() ?: "0"),
                stringResource(id = R.string.total_leads) to summary.totalLeadsCount.toString(),
                stringResource(id = R.string.paid_subscribers) to summary.transactions.sumOf { it.customerCount }.toString()
            )
        )

        TransactionListSection(
            transactions = summary.transactions,
            monthFormatter = monthFormatter
        )
    }
}

@Composable
fun StatsSection(header: String, stats: List<Pair<String, String>>) {
    ElevatedCard(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 16.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .background(MaterialTheme.colorScheme.background)
                .padding(16.dp)
        ) {
            SectionHeader(text = header)
            stats.forEach { (title, value) ->
                StatView(title = title, value = value)
            }
        }
    }
}

@Composable
fun TransactionListSection(
    transactions: List<ReferralTransactionDetail>,
    monthFormatter: SimpleDateFormat
) {
    ElevatedCard(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 16.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .background(MaterialTheme.colorScheme.background)
                .padding(16.dp)
        ) {
            SectionHeader(text = stringResource(id = R.string.paid_rewards))
            transactions.forEach { transaction ->
                TransactionView(transaction = transaction, monthFormatter = monthFormatter)
            }
        }
    }
}

@Composable
fun EmptyStateView() {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 16.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text(
            text = stringResource(id = R.string.referral_rewards),
            style = typography(textVariant = TextVariant.Body),
            textAlign = TextAlign.Center,
        )
        Text(
            text = stringResource(id = R.string.referral_rewards_description),
            style = typography(textVariant = TextVariant.Body),
            textAlign = TextAlign.Center
        )
    }
}

@Composable
fun SectionHeader(text: String) {
    Text(
        text = text,
        style = typography(textVariant = TextVariant.Body),
        modifier = Modifier.padding(bottom = 16.dp)
    )
}

@Composable
fun StatView(title: String, value: String) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 5.dp)
    ) {
        Text(
            text = title,
            style = typography(textVariant = TextVariant.Body),
        )
        Spacer(modifier = Modifier.weight(1f))
        Text(
            text = if (value == "0") "-" else value,
            style = typography(textVariant = TextVariant.Body),
            fontWeight = FontWeight.Bold
        )
    }
}

@Composable
private fun TransactionView(transaction: ReferralTransactionDetail, monthFormatter: SimpleDateFormat) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 5.dp)
    ) {
        Text(text = monthFormatter.format(transaction.transactionMonth.toDate()))
        Spacer(modifier = Modifier.weight(1f))
        Column {
            Text(text = stringResource(id = R.string.clicks_label, transaction.visitorCount))
            Text(text = stringResource(id = R.string.leads_label, transaction.leadsCount))
            Text(text = stringResource(id = R.string.buyers_label, transaction.customerCount))
        }
        Spacer(modifier = Modifier.weight(1f))
        Text(text = formatCurrency(transaction.earnings))
    }
}

private fun formatCurrency(amount: Double?): String {
    return amount?.let { "$${it}" } ?: "$0.00"
}

@Preview(showBackground = true)
@Composable
fun ReferralStatsPreview() {
    ReferralStats()
}
