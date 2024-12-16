// swiftlint:disable all
import Amplify
import Foundation

extension Team {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case version
    case totalSeats
    case usedSeats
    case owner
    case members
    case stripePriceId
    case subscriptionId
    case subscriptionItemId
    case invitationState
    case subscriptionState
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let team = Team.keys
    
    model.authRules = [
      rule(allow: .owner, ownerField: "owner", identityClaim: "cognito:username", provider: .userPools, operations: [.create, .update, .delete, .read]),
      rule(allow: .groups, groupClaim: "cognito:groups", groups: ["content"], provider: .userPools, operations: [.create, .update, .delete, .read]),
      rule(allow: .private, operations: [.read])
    ]
    
    model.listPluralName = "Teams"
    model.syncPluralName = "Teams"
    
    model.attributes(
      .index(fields: ["id"], name: nil),
      .index(fields: ["owner"], name: "teamsByOwner"),
      .primaryKey(fields: [team.id])
    )
    
    model.fields(
      .field(team.id, is: .required, ofType: .string),
      .field(team.version, is: .optional, ofType: .int),
      .field(team.totalSeats, is: .optional, ofType: .int),
      .field(team.usedSeats, is: .optional, ofType: .int),
      .field(team.owner, is: .required, ofType: .string),
      .hasMany(team.members, is: .optional, ofType: TeamMember.self, associatedFields: [TeamMember.keys.team]),
      .field(team.stripePriceId, is: .optional, ofType: .string),
      .field(team.subscriptionId, is: .optional, ofType: .string),
      .field(team.subscriptionItemId, is: .optional, ofType: .string),
      .field(team.invitationState, is: .optional, ofType: .enum(type: TeamInvitationState.self)),
      .field(team.subscriptionState, is: .optional, ofType: .enum(type: TeamSubscriptionState.self)),
      .field(team.createdAt, is: .optional, isReadOnly: true, ofType: .dateTime),
      .field(team.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<Team> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension Team: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Default
  public typealias IdentifierProtocol = DefaultModelIdentifier<Self>
}
extension ModelPath where ModelType == Team {
  public var id: FieldPath<String>   {
      string("id") 
    }
  public var version: FieldPath<Int>   {
      int("version") 
    }
  public var totalSeats: FieldPath<Int>   {
      int("totalSeats") 
    }
  public var usedSeats: FieldPath<Int>   {
      int("usedSeats") 
    }
  public var owner: FieldPath<String>   {
      string("owner") 
    }
  public var members: ModelPath<TeamMember>   {
      TeamMember.Path(name: "members", isCollection: true, parent: self) 
    }
  public var stripePriceId: FieldPath<String>   {
      string("stripePriceId") 
    }
  public var subscriptionId: FieldPath<String>   {
      string("subscriptionId") 
    }
  public var subscriptionItemId: FieldPath<String>   {
      string("subscriptionItemId") 
    }
  public var createdAt: FieldPath<Temporal.DateTime>   {
      datetime("createdAt") 
    }
  public var updatedAt: FieldPath<Temporal.DateTime>   {
      datetime("updatedAt") 
    }
}