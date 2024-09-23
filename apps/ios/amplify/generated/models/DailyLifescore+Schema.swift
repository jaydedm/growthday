// swiftlint:disable all
import Amplify
import Foundation

extension DailyLifescore {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case clarityScore
    case energyScore
    case necessityScore
    case productivityScore
    case influenceScore
    case courageScore
    case movementScore
    case moodScore
    case sleepScore
    case nutritionScore
    case averageScorePercentage
    case createdAt
    case parentId
    case owner
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let dailyLifescore = DailyLifescore.keys
    
    model.authRules = [
      rule(allow: .owner, ownerField: "owner", identityClaim: "cognito:username", provider: .userPools, operations: [.create, .update, .delete, .read])
    ]
    
    model.listPluralName = "DailyLifescores"
    model.syncPluralName = "DailyLifescores"
    
    model.attributes(
      .index(fields: ["parentId", "owner"], name: "dailyLifescoresByParentIdAndOwner"),
      .index(fields: ["owner", "createdAt"], name: "dailyLifescoresByOwnerAndCreatedAt"),
      .primaryKey(fields: [dailyLifescore.id])
    )
    
    model.fields(
      .field(dailyLifescore.id, is: .required, ofType: .string),
      .field(dailyLifescore.clarityScore, is: .required, ofType: .int),
      .field(dailyLifescore.energyScore, is: .required, ofType: .int),
      .field(dailyLifescore.necessityScore, is: .required, ofType: .int),
      .field(dailyLifescore.productivityScore, is: .required, ofType: .int),
      .field(dailyLifescore.influenceScore, is: .required, ofType: .int),
      .field(dailyLifescore.courageScore, is: .required, ofType: .int),
      .field(dailyLifescore.movementScore, is: .required, ofType: .int),
      .field(dailyLifescore.moodScore, is: .required, ofType: .int),
      .field(dailyLifescore.sleepScore, is: .required, ofType: .int),
      .field(dailyLifescore.nutritionScore, is: .required, ofType: .int),
      .field(dailyLifescore.averageScorePercentage, is: .required, ofType: .int),
      .field(dailyLifescore.createdAt, is: .required, ofType: .dateTime),
      .field(dailyLifescore.parentId, is: .optional, ofType: .string),
      .field(dailyLifescore.owner, is: .optional, ofType: .string),
      .field(dailyLifescore.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<DailyLifescore> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension DailyLifescore: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Default
  public typealias IdentifierProtocol = DefaultModelIdentifier<Self>
}
extension ModelPath where ModelType == DailyLifescore {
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
  public var movementScore: FieldPath<Int>   {
      int("movementScore") 
    }
  public var moodScore: FieldPath<Int>   {
      int("moodScore") 
    }
  public var sleepScore: FieldPath<Int>   {
      int("sleepScore") 
    }
  public var nutritionScore: FieldPath<Int>   {
      int("nutritionScore") 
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