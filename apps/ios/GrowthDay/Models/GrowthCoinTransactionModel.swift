import Foundation
import Amplify

typealias coinTransactionValidator = (_ mostRecentTransaction: GrowthCoinTransaction?, _ mostRecentTransactionBySourceEvent: GrowthCoinTransaction?) -> Bool

struct GrowthCoinTransactionModel {
    
    static func createGrowthCoinTransaction(
        coinsAdded: Int,
        source: GrowthCoinTransactionSource,
        sourceEvent: GrowthCoinTransactionSourceEvent,
        coinTransactionValidator: coinTransactionValidator? = nil
    ) async -> GrowthCoinTransaction? {
        
        let createdAt = ISO8601DateFormatter().string(from: Date().startOfDayUTC())
        
        // Fetch the most recent transaction by owner
        let mostRecentTransactionResponse = await GrowthDayAPI.query(
            request: .listGrowthCoinTransactionByOwnerAndCreatedAt(
                limit: 1
            )
        )
        let mostRecentTransaction = mostRecentTransactionResponse?.items.first
        
        // Fetch the most recent transaction by source event
        let mostRecentTransactionBySourceEventResponse = await GrowthDayAPI.query(
            request: .listGrowthCoinTransactionBySourceEventAndCreatedAt(
                sourceEvent: sourceEvent.rawValue,
                createdAt: createdAt,
                limit: 1
            )
        )
        let mostRecentTransactionBySourceEvent = mostRecentTransactionBySourceEventResponse?.items.first
        
        // Determine if coins should not be added
        let shouldProcessTransaction = coinTransactionValidator?(mostRecentTransaction, mostRecentTransactionBySourceEvent) ?? false
        
        if shouldProcessTransaction {
            // Calculate balances
            let startBalance = mostRecentTransaction?.endBalance ?? 0
            let endBalance = startBalance + coinsAdded
            
            // Build the transaction
            let transaction = GrowthCoinTransaction(
                coinsAdded: coinsAdded,
                startBalance: startBalance,
                endBalance: endBalance,
                createdAt: Temporal.DateTime(Date()),
                source: source,
                sourceEvent: sourceEvent
            )
            
            // Create the transaction via GraphQL API
            return await GrowthDayAPI.mutate(
                request: .create(transaction, authMode: .amazonCognitoUserPools)
            )
        }
        return nil
    }
}

