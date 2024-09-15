// swiftlint:disable all
import Amplify
import Foundation

public struct DashboardCard: Model {
  public let date: Temporal.Date
  public var children: List<DashboardCardItem>?
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(date: Temporal.Date,
      children: List<DashboardCardItem>? = []) {
    self.init(date: date,
      children: children,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(date: Temporal.Date,
      children: List<DashboardCardItem>? = [],
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.date = date
      self.children = children
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
}