// swiftlint:disable all
import Amplify
import Foundation

public struct TeamMember: Model {
  public let id: String
  public var email: String?
  public var firstName: String?
  public var lastName: String?
  public var subscriptionState: TeamSubscriptionState?
  internal var _team: LazyReference<Team>
  public var team: Team?   {
      get async throws { 
        try await _team.get()
      } 
    }
  public var owner: String
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      email: String? = nil,
      firstName: String? = nil,
      lastName: String? = nil,
      subscriptionState: TeamSubscriptionState? = nil,
      team: Team? = nil,
      owner: String) {
    self.init(id: id,
      email: email,
      firstName: firstName,
      lastName: lastName,
      subscriptionState: subscriptionState,
      team: team,
      owner: owner,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      email: String? = nil,
      firstName: String? = nil,
      lastName: String? = nil,
      subscriptionState: TeamSubscriptionState? = nil,
      team: Team? = nil,
      owner: String,
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self.email = email
      self.firstName = firstName
      self.lastName = lastName
      self.subscriptionState = subscriptionState
      self._team = LazyReference(team)
      self.owner = owner
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
  public mutating func setTeam(_ team: Team? = nil) {
    self._team = LazyReference(team)
  }
  public init(from decoder: Decoder) throws {
      let values = try decoder.container(keyedBy: CodingKeys.self)
      id = try values.decode(String.self, forKey: .id)
      email = try? values.decode(String?.self, forKey: .email)
      firstName = try? values.decode(String?.self, forKey: .firstName)
      lastName = try? values.decode(String?.self, forKey: .lastName)
      subscriptionState = try? values.decode(TeamSubscriptionState?.self, forKey: .subscriptionState)
      _team = try values.decodeIfPresent(LazyReference<Team>.self, forKey: .team) ?? LazyReference(identifiers: nil)
      owner = try values.decode(String.self, forKey: .owner)
      createdAt = try? values.decode(Temporal.DateTime?.self, forKey: .createdAt)
      updatedAt = try? values.decode(Temporal.DateTime?.self, forKey: .updatedAt)
  }
  public func encode(to encoder: Encoder) throws {
      var container = encoder.container(keyedBy: CodingKeys.self)
      try container.encode(id, forKey: .id)
      try container.encode(email, forKey: .email)
      try container.encode(firstName, forKey: .firstName)
      try container.encode(lastName, forKey: .lastName)
      try container.encode(subscriptionState, forKey: .subscriptionState)
      try container.encode(_team, forKey: .team)
      try container.encode(owner, forKey: .owner)
      try container.encode(createdAt, forKey: .createdAt)
      try container.encode(updatedAt, forKey: .updatedAt)
  }
}