import Foundation
import Amplify

struct GrowthCoinModel {
    
    static func createTransaction(
        coinsAdded: Int,
        source: GrowthCoinTransactionSource,
        sourceEvent: GrowthCoinTransactionSourceEvent,
        validator: GrowthCoinTransactionValidator? = .oncePerDay
    ) async -> GrowthCoinTransaction? {
        let owner = await AuthSessionModel.getCurrentUser()?.userId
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
        let shouldProcessTransaction = validator?.validate(mostRecentTransaction, mostRecentTransactionBySourceEvent) ?? false
        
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
                sourceEvent: sourceEvent,
                owner: owner
            )
            
            // Create the transaction via GraphQL API
            if let res = await GrowthDayAPI.mutate(
                request: .create(transaction, authMode: .amazonCognitoUserPools)){
                Analytics.track(
                    event: GrowthCoinEarnedEvent (
                        eventName: "coin_earned",
                        source: res.source.rawValue,
                        sourceEvent: res.sourceEvent.rawValue,
                        count: coinsAdded,
                        balance: res.endBalance
                    )
                )
                return res
            }
            
        }
        return nil
    }
}

enum GrowthCoinTransactionValidator {
    case oncePerDay
    case noValidation
    
    func validate(_ mostRecentTransaction: GrowthCoinTransaction?, _ mostRecentTransactionBySourceEvent: GrowthCoinTransaction?) -> Bool {
        switch self {
        case .oncePerDay:
            return validateOncePerDay(mostRecentTransaction, mostRecentTransactionBySourceEvent)
        case .noValidation:
            return true
        }
    }
    
    private func validateOncePerDay(_ mostRecentTransaction: GrowthCoinTransaction?, _ mostRecentTransactionBySourceEvent: GrowthCoinTransaction?) -> Bool {
        guard let mostRecentTransactionBySourceEvent else { return true }
        let mostRecentTransactionCreatedAt = mostRecentTransactionBySourceEvent.createdAt.iso8601Date
        return !Calendar.current.isDateInToday(mostRecentTransactionCreatedAt)
    }
}

