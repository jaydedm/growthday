// swiftlint:disable all
import Amplify
import Foundation

public struct Todo: Model {
  public let id: String
  public var title: String
  public var frequency: TodoFrequency
  public var weekday: Int?
  public var date: Temporal.DateTime
  public var owner: String?
  public var completed: Bool?
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      title: String,
      frequency: TodoFrequency,
      weekday: Int? = nil,
      date: Temporal.DateTime,
      owner: String? = nil,
      completed: Bool? = nil) {
    self.init(id: id,
      title: title,
      frequency: frequency,
      weekday: weekday,
      date: date,
      owner: owner,
      completed: completed,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      title: String,
      frequency: TodoFrequency,
      weekday: Int? = nil,
      date: Temporal.DateTime,
      owner: String? = nil,
      completed: Bool? = nil,
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self.title = title
      self.frequency = frequency
      self.weekday = weekday
      self.date = date
      self.owner = owner
      self.completed = completed
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
}