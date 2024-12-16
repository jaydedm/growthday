// swiftlint:disable all
import Amplify
import Foundation

public struct Team: Model {
  public let id: String
  public var version: Int?
  public var totalSeats: Int?
  public var usedSeats: Int?
  public var owner: String
  public var members: List<TeamMember>?
  public var stripePriceId: String?
  public var subscriptionId: String?
  public var subscriptionItemId: String?
  public var invitationState: TeamInvitationState?
  public var subscriptionState: TeamSubscriptionState?
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      version: Int? = nil,
      totalSeats: Int? = nil,
      usedSeats: Int? = nil,
      owner: String,
      members: List<TeamMember>? = [],
      stripePriceId: String? = nil,
      subscriptionId: String? = nil,
      subscriptionItemId: String? = nil,
      invitationState: TeamInvitationState? = nil,
      subscriptionState: TeamSubscriptionState? = nil) {
    self.init(id: id,
      version: version,
      totalSeats: totalSeats,
      usedSeats: usedSeats,
      owner: owner,
      members: members,
      stripePriceId: stripePriceId,
      subscriptionId: subscriptionId,
      subscriptionItemId: subscriptionItemId,
      invitationState: invitationState,
      subscriptionState: subscriptionState,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      version: Int? = nil,
      totalSeats: Int? = nil,
      usedSeats: Int? = nil,
      owner: String,
      members: List<TeamMember>? = [],
      stripePriceId: String? = nil,
      subscriptionId: String? = nil,
      subscriptionItemId: String? = nil,
      invitationState: TeamInvitationState? = nil,
      subscriptionState: TeamSubscriptionState? = nil,
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self.version = version
      self.totalSeats = totalSeats
      self.usedSeats = usedSeats
      self.owner = owner
      self.members = members
      self.stripePriceId = stripePriceId
      self.subscriptionId = subscriptionId
      self.subscriptionItemId = subscriptionItemId
      self.invitationState = invitationState
      self.subscriptionState = subscriptionState
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
}