// swiftlint:disable all
import Amplify
import Foundation

public struct GrowthCoinTransaction: Model {
  public let id: String
  public var coinsAdded: Int
  public var startBalance: Int
  public var endBalance: Int
  public var createdAt: Temporal.DateTime
  public var source: GrowthCoinTransactionSource
  public var sourceEvent: GrowthCoinTransactionSourceEvent
  public var owner: String?
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      coinsAdded: Int,
      startBalance: Int,
      endBalance: Int,
      createdAt: Temporal.DateTime,
      source: GrowthCoinTransactionSource,
      sourceEvent: GrowthCoinTransactionSourceEvent,
      owner: String? = nil) {
    self.init(id: id,
      coinsAdded: coinsAdded,
      startBalance: startBalance,
      endBalance: endBalance,
      createdAt: createdAt,
      source: source,
      sourceEvent: sourceEvent,
      owner: owner,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      coinsAdded: Int,
      startBalance: Int,
      endBalance: Int,
      createdAt: Temporal.DateTime,
      source: GrowthCoinTransactionSource,
      sourceEvent: GrowthCoinTransactionSourceEvent,
      owner: String? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self.coinsAdded = coinsAdded
      self.startBalance = startBalance
      self.endBalance = endBalance
      self.createdAt = createdAt
      self.source = source
      self.sourceEvent = sourceEvent
      self.owner = owner
      self.updatedAt = updatedAt
  }
}