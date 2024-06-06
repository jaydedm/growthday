// swiftlint:disable all
import Amplify
import Foundation

extension WeeklyLifescore {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case clarityScore
    case energyScore
    case necessityScore
    case productivityScore
    case influenceScore
    case courageScore
    case averageScorePercentage
    case createdAt
    case owner
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let weeklyLifescore = WeeklyLifescore.keys
    
    model.authRules = [
      rule(allow: .owner, ownerField: "owner", identityClaim: "cognito:username", provider: .userPools, operations: [.create, .update, .delete, .read])
    ]
    
    model.listPluralName = "WeeklyLifescores"
    model.syncPluralName = "WeeklyLifescores"
    
    model.attributes(
      .index(fields: ["owner", "createdAt"], name: "weeklyLifescoresByOwnerAndCreatedAt"),
      .primaryKey(fields: [weeklyLifescore.id])
    )
    
    model.fields(
      .field(weeklyLifescore.id, is: .required, ofType: .string),
      .field(weeklyLifescore.clarityScore, is: .required, ofType: .int),
      .field(weeklyLifescore.energyScore, is: .required, ofType: .int),
      .field(weeklyLifescore.necessityScore, is: .required, ofType: .int),
      .field(weeklyLifescore.productivityScore, is: .required, ofType: .int),
      .field(weeklyLifescore.influenceScore, is: .required, ofType: .int),
      .field(weeklyLifescore.courageScore, is: .required, ofType: .int),
      .field(weeklyLifescore.averageScorePercentage, is: .required, ofType: .int),
      .field(weeklyLifescore.createdAt, is: .required, ofType: .dateTime),
      .field(weeklyLifescore.owner, is: .optional, ofType: .string),
      .field(weeklyLifescore.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<WeeklyLifescore> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension WeeklyLifescore: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Default
  public typealias IdentifierProtocol = DefaultModelIdentifier<Self>
}
extension ModelPath where ModelType == WeeklyLifescore {
  public var id: FieldPath<String>   {
      string("id") 
    }
  public var clarityScore: FieldPath<Int>   {
      int("clarityScore") 
    }
  public var energyScore: FieldPath<Int>   {
      int("energyScore") 
    }
  public var necessityScore: FieldPath<Int>   {
      int("necessityScore") 
    }
  public var productivityScore: FieldPath<Int>   {
      int("productivityScore") 
    }
  public var influenceScore: FieldPath<Int>   {
      int("influenceScore") 
    }
  public var courageScore: FieldPath<Int>   {
      int("courageScore") 
    }
  public var averageScorePercentage: FieldPath<Int>   {
      int("averageScorePercentage") 
    }
  public var createdAt: FieldPath<Temporal.DateTime>   {
      datetime("createdAt") 
    }
  public var owner: FieldPath<String>   {
      string("owner") 
    }
  public var updatedAt: FieldPath<Temporal.DateTime>   {
      datetime("updatedAt") 
    }
}