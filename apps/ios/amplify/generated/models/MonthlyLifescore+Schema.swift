// swiftlint:disable all
import Amplify
import Foundation

extension MonthlyLifescore {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case healthScore
    case mentalAndEmotionalScore
    case partnerAndLoveScore
    case familyScore
    case friendScore
    case missionScore
    case experienceScore
    case spiritScore
    case financeScore
    case learningScore
    case averageScorePercentage
    case createdAt
    case parentId
    case owner
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let monthlyLifescore = MonthlyLifescore.keys
    
    model.authRules = [
      rule(allow: .owner, ownerField: "owner", identityClaim: "cognito:username", provider: .userPools, operations: [.create, .update, .delete, .read])
    ]
    
    model.listPluralName = "MonthlyLifescores"
    model.syncPluralName = "MonthlyLifescores"
    
    model.attributes(
      .index(fields: ["parentId", "owner"], name: "monthlyLifescoresByParentIdAndOwner"),
      .index(fields: ["owner", "createdAt"], name: "monthlyLifescoresByOwnerAndCreatedAt"),
      .primaryKey(fields: [monthlyLifescore.id])
    )
    
    model.fields(
      .field(monthlyLifescore.id, is: .required, ofType: .string),
      .field(monthlyLifescore.healthScore, is: .required, ofType: .int),
      .field(monthlyLifescore.mentalAndEmotionalScore, is: .required, ofType: .int),
      .field(monthlyLifescore.partnerAndLoveScore, is: .required, ofType: .int),
      .field(monthlyLifescore.familyScore, is: .required, ofType: .int),
      .field(monthlyLifescore.friendScore, is: .required, ofType: .int),
      .field(monthlyLifescore.missionScore, is: .required, ofType: .int),
      .field(monthlyLifescore.experienceScore, is: .required, ofType: .int),
      .field(monthlyLifescore.spiritScore, is: .required, ofType: .int),
      .field(monthlyLifescore.financeScore, is: .required, ofType: .int),
      .field(monthlyLifescore.learningScore, is: .required, ofType: .int),
      .field(monthlyLifescore.averageScorePercentage, is: .required, ofType: .int),
      .field(monthlyLifescore.createdAt, is: .required, ofType: .dateTime),
      .field(monthlyLifescore.parentId, is: .optional, ofType: .string),
      .field(monthlyLifescore.owner, is: .optional, ofType: .string),
      .field(monthlyLifescore.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<MonthlyLifescore> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension MonthlyLifescore: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Default
  public typealias IdentifierProtocol = DefaultModelIdentifier<Self>
}
extension ModelPath where ModelType == MonthlyLifescore {
  public var id: FieldPath<String>   {
      string("id") 
    }
  public var healthScore: FieldPath<Int>   {
      int("healthScore") 
    }
  public var mentalAndEmotionalScore: FieldPath<Int>   {
      int("mentalAndEmotionalScore") 
    }
  public var partnerAndLoveScore: FieldPath<Int>   {
      int("partnerAndLoveScore") 
    }
  public var familyScore: FieldPath<Int>   {
      int("familyScore") 
    }
  public var friendScore: FieldPath<Int>   {
      int("friendScore") 
    }
  public var missionScore: FieldPath<Int>   {
      int("missionScore") 
    }
  public var experienceScore: FieldPath<Int>   {
      int("experienceScore") 
    }
  public var spiritScore: FieldPath<Int>   {
      int("spiritScore") 
    }
  public var financeScore: FieldPath<Int>   {
      int("financeScore") 
    }
  public var learningScore: FieldPath<Int>   {
      int("learningScore") 
    }
  public var averageScorePercentage: FieldPath<Int>   {
      int("averageScorePercentage") 
    }
  public var createdAt: FieldPath<Temporal.DateTime>   {
      datetime("createdAt") 
    }
  public var parentId: FieldPath<String>   {
      string("parentId") 
    }
  public var owner: FieldPath<String>   {
      string("owner") 
    }
  public var updatedAt: FieldPath<Temporal.DateTime>   {
      datetime("updatedAt") 
    }
}