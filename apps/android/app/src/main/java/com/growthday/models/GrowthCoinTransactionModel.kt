package com.growthday.models

import androidx.lifecycle.ViewModel
import aws.smithy.kotlin.runtime.time.Instant
import com.amplifyframework.api.graphql.model.ModelMutation
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.GrowthCoinTransaction
import com.amplifyframework.datastore.generated.model.GrowthCoinTransactionSource
import com.amplifyframework.datastore.generated.model.GrowthCoinTransactionSourceEvent
import com.growthday.growthday.services.api.queries.listGrowthCoinTransactionBySourceAndCreatedAt
import com.growthday.services.analytics.AnalyticsService
import com.growthday.services.analytics.GrowthCoinEarnedEvent
import com.growthday.services.api.GrowthDayAPI
import com.growthday.services.api.queries.listGrowthCoinTransactionByOwnerAndCreatedAt
import com.growthday.services.api.queries.listGrowthCoinTransactionByOwnerAndSourceEventAndCreatedAt
import java.time.LocalDateTime
import java.time.ZoneOffset
import java.time.format.DateTimeFormatter

typealias ShouldNotAddCoinsCallback = (
    mostRecentTransaction: GrowthCoinTransaction?,
    mostRecentTransactionBySourceEvent: GrowthCoinTransaction?,
    mostRecentTransactionBySource: GrowthCoinTransaction?
) -> Boolean

class GrowthCoinTransactionModel : ViewModel() {

    suspend fun createGrowthCoinTransaction(
        coinsAdded: Int,
        source: GrowthCoinTransactionSource,
        sourceEvent: GrowthCoinTransactionSourceEvent,
        shouldNotAddCoinsCallback: ShouldNotAddCoinsCallback? = null
    ): GrowthCoinTransaction? {
        return try {
            val userId = AuthSessionModel.getUser().userId
            val createdAt =
                LocalDateTime.now().toLocalDate().atStartOfDay().atOffset(ZoneOffset.UTC).format(
                    DateTimeFormatter.ISO_INSTANT
                )
            val mostRecentTransaction =
                listGrowthCoinTransactionByOwnerAndCreatedAt(userId, 1).firstOrNull()
            val mostRecentTransactionBySource = listGrowthCoinTransactionBySourceAndCreatedAt(
                source.name,
                createdAt,
                1
            ).firstOrNull()
            val mostRecentTransactionBySourceEvent =
                listGrowthCoinTransactionByOwnerAndSourceEventAndCreatedAt(
                    userId,
                    sourceEvent.name,
                    createdAt,
                    1
                ).firstOrNull()

            val shouldNotAddCoins = shouldNotAddCoinsCallback?.invoke(
                mostRecentTransaction,
                mostRecentTransactionBySourceEvent,
                mostRecentTransactionBySource
            ) ?: false

            if (shouldNotAddCoins) {
                null
            } else {
                val startBalance = mostRecentTransaction?.endBalance ?: 0
                val endBalance = startBalance + coinsAdded
                val transaction = GrowthCoinTransaction.builder()
                    .coinsAdded(coinsAdded)
                    .startBalance(startBalance)
                    .endBalance(endBalance)
                    .createdAt(Temporal.DateTime(Instant.now().toString()))
                    .source(source)
                    .sourceEvent(sourceEvent)
                    .owner(userId)
                    .build()


                val createdTransaction = GrowthDayAPI.mutate(ModelMutation.create(transaction))

                AnalyticsService.track(
                    GrowthCoinEarnedEvent(
                        source = source.name,
                        sourceEvent = sourceEvent.name,
                        count = coinsAdded,
                        balance = endBalance
                    )
                )

                return transaction
            }
        } catch (e: Exception) {
            null
        }
    }

}
