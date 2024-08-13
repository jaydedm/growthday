// swiftlint:disable all
import Amplify
import Foundation

extension ChallengeProgress {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case entityId
    case startTime
    case endTime
    case completeTime
    case coinsEarned
    case children
    case owner
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let challengeProgress = ChallengeProgress.keys
    
    model.authRules = [
      rule(allow: .owner, ownerField: "owner", identityClaim: "cognito:username", provider: .userPools, operations: [.create, .update, .delete, .read])
    ]
    
    model.listPluralName = "ChallengeProgresses"
    model.syncPluralName = "ChallengeProgresses"
    
    model.attributes(
      .index(fields: ["owner", "endTime"], name: "challengeProgressesByOwnerAndEndTime"),
      .primaryKey(fields: [challengeProgress.id])
    )
    
    model.fields(
      .field(challengeProgress.id, is: .required, ofType: .string),
      .field(challengeProgress.entityId, is: .required, ofType: .string),
      .field(challengeProgress.startTime, is: .required, ofType: .dateTime),
      .field(challengeProgress.endTime, is: .required, ofType: .dateTime),
      .field(challengeProgress.completeTime, is: .optional, ofType: .dateTime),
      .field(challengeProgress.coinsEarned, is: .optional, ofType: .int),
      .field(challengeProgress.children, is: .optional, ofType: .embeddedCollection(of: ChallengeDayProgress.self)),
      .field(challengeProgress.owner, is: .optional, ofType: .string),
      .field(challengeProgress.createdAt, is: .optional, isReadOnly: true, ofType: .dateTime),
      .field(challengeProgress.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<ChallengeProgress> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension ChallengeProgress: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Default
  public typealias IdentifierProtocol = DefaultModelIdentifier<Self>
}
extension ModelPath where ModelType == ChallengeProgress {
  public var id: FieldPath<String>   {
      string("id") 
    }
  public var entityId: FieldPath<String>   {
      string("entityId") 
    }
  public var startTime: FieldPath<Temporal.DateTime>   {
      datetime("startTime") 
    }
  public var endTime: FieldPath<Temporal.DateTime>   {
      datetime("endTime") 
    }
  public var completeTime: FieldPath<Temporal.DateTime>   {
      datetime("completeTime") 
    }
  public var coinsEarned: FieldPath<Int>   {
      int("coinsEarned") 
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