// swiftlint:disable all
import Amplify
import Foundation

public struct Checklist: Model {
  public let owner: String
  public let date: Temporal.Date
  public var items: [ItemCompletion?]?
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(owner: String,
      date: Temporal.Date,
      items: [ItemCompletion?]? = nil) {
    self.init(owner: owner,
      date: date,
      items: items,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(owner: String,
      date: Temporal.Date,
      items: [ItemCompletion?]? = nil,
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.owner = owner
      self.date = date
      self.items = items
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
}