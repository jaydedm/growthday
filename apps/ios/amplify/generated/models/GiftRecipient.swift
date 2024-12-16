// swiftlint:disable all
import Amplify
import Foundation

public struct GiftRecipient: Model {
  public let id: String
  public var firstName: String?
  public var lastName: String?
  public var email: String?
  public var stripePriceId: String?
  public var subscriptionId: String?
  public var createdAt: Temporal.DateTime
  public var owner: String
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      firstName: String? = nil,
      lastName: String? = nil,
      email: String? = nil,
      stripePriceId: String? = nil,
      subscriptionId: String? = nil,
      createdAt: Temporal.DateTime,
      owner: String) {
    self.init(id: id,
      firstName: firstName,
      lastName: lastName,
      email: email,
      stripePriceId: stripePriceId,
      subscriptionId: subscriptionId,
      createdAt: createdAt,
      owner: owner,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      firstName: String? = nil,
      lastName: String? = nil,
      email: String? = nil,
      stripePriceId: String? = nil,
      subscriptionId: String? = nil,
      createdAt: Temporal.DateTime,
      owner: String,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self.firstName = firstName
      self.lastName = lastName
      self.email = email
      self.stripePriceId = stripePriceId
      self.subscriptionId = subscriptionId
      self.createdAt = createdAt
      self.owner = owner
      self.updatedAt = updatedAt
  }
}