// swiftlint:disable all
import Amplify
import Foundation

public struct ChecklistItem: Model {
  public let id: String
  public var owner: String
  public var title: String
  public var frequency: ItemFrequency?
  public var date: Temporal.Date
  public var endDate: Temporal.Date?
  public var weekday: DayOfWeek?
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      owner: String,
      title: String,
      frequency: ItemFrequency? = nil,
      date: Temporal.Date,
      endDate: Temporal.Date? = nil,
      weekday: DayOfWeek? = nil) {
    self.init(id: id,
      owner: owner,
      title: title,
      frequency: frequency,
      date: date,
      endDate: endDate,
      weekday: weekday,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      owner: String,
      title: String,
      frequency: ItemFrequency? = nil,
      date: Temporal.Date,
      endDate: Temporal.Date? = nil,
      weekday: DayOfWeek? = nil,
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self.owner = owner
      self.title = title
      self.frequency = frequency
      self.date = date
      self.endDate = endDate
      self.weekday = weekday
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
}