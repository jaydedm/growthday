// swiftlint:disable all
import Amplify
import Foundation

public struct DashboardProgress: Model {
  public let date: Temporal.Date
  public var completeTime: Temporal.DateTime?
  public var children: [DashboardProgressItem]?
  public let owner: String
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(date: Temporal.Date,
      completeTime: Temporal.DateTime? = nil,
      children: [DashboardProgressItem]? = nil,
      owner: String) {
    self.init(date: date,
      completeTime: completeTime,
      children: children,
      owner: owner,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(date: Temporal.Date,
      completeTime: Temporal.DateTime? = nil,
      children: [DashboardProgressItem]? = nil,
      owner: String,
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.date = date
      self.completeTime = completeTime
      self.children = children
      self.owner = owner
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
}