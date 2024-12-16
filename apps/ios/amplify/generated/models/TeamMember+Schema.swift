// swiftlint:disable all
import Amplify
import Foundation

extension TeamMember {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case email
    case firstName
    case lastName
    case subscriptionState
    case team
    case owner
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let teamMember = TeamMember.keys
    
    model.authRules = [
      rule(allow: .owner, ownerField: "owner", identityClaim: "cognito:username", provider: .userPools, operations: [.read]),
      rule(allow: .groups, groupClaim: "cognito:groups", groups: ["content"], provider: .userPools, operations: [.create, .update, .delete, .read]),
      rule(allow: .private, operations: [.read])
    ]
    
    model.listPluralName = "TeamMembers"
    model.syncPluralName = "TeamMembers"
    
    model.attributes(
      .index(fields: ["teamId", "firstName", "lastName"], name: "teamMembersByTeamIdAndFirstNameAndLastName"),
      .index(fields: ["owner", "teamId"], name: "teamMembersByOwnerAndTeamId"),
      .primaryKey(fields: [teamMember.id])
    )
    
    model.fields(
      .field(teamMember.id, is: .required, ofType: .string),
      .field(teamMember.email, is: .optional, ofType: .string),
      .field(teamMember.firstName, is: .optional, ofType: .string),
      .field(teamMember.lastName, is: .optional, ofType: .string),
      .field(teamMember.subscriptionState, is: .optional, ofType: .enum(type: TeamSubscriptionState.self)),
      .belongsTo(teamMember.team, is: .optional, ofType: Team.self, targetNames: ["teamId"]),
      .field(teamMember.owner, is: .required, ofType: .string),
      .field(teamMember.createdAt, is: .optional, isReadOnly: true, ofType: .dateTime),
      .field(teamMember.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<TeamMember> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension TeamMember: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Default
  public typealias IdentifierProtocol = DefaultModelIdentifier<Self>
}
extension ModelPath where ModelType == TeamMember {
  public var id: FieldPath<String>   {
      string("id") 
    }
  public var email: FieldPath<String>   {
      string("email") 
    }
  public var firstName: FieldPath<String>   {
      string("firstName") 
    }
  public var lastName: FieldPath<String>   {
      string("lastName") 
    }
  public var team: ModelPath<Team>   {
      Team.Path(name: "team", parent: self) 
    }
  public var owner: FieldPath<String>   {
      string("owner") 
    }
  public var createdAt: FieldPath<Temporal.DateTime>   {
      datetime("createdAt") 
    }
  public var updatedAt: FieldPath<Temporal.DateTime>   {
      datetime("updatedAt") 
    }
}