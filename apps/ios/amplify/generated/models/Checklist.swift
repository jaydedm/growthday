// swiftlint:disable all
import Amplify
import Foundation

public struct Checklist: Model {
  public let owner: String
  public let date: Temporal.Date
  public var items: [ItemCompletion?]?
  public var started: Bool?
  public var completed: Bool?
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(owner: String,
      date: Temporal.Date,
      items: [ItemCompletion?]? = nil,
      started: Bool? = nil,
      completed: Bool? = nil) {
    self.init(owner: owner,
      date: date,
      items: items,
      started: started,
      completed: completed,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(owner: String,
      date: Temporal.Date,
      items: [ItemCompletion?]? = nil,
      started: Bool? = nil,
      completed: Bool? = nil,
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.owner = owner
      self.date = date
      self.items = items
      self.started = started
      self.completed = completed
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
}