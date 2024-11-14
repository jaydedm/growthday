// swiftlint:disable all
import Amplify
import Foundation

extension GrowthCoinTransaction {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case coinsAdded
    case startBalance
    case endBalance
    case createdAt
    case source
    case sourceEvent
    case owner
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let growthCoinTransaction = GrowthCoinTransaction.keys
    
    model.authRules = [
      rule(allow: .owner, ownerField: "owner", identityClaim: "cognito:username", provider: .userPools, operations: [.create, .update, .delete, .read])
    ]
    
    model.listPluralName = "GrowthCoinTransactions"
    model.syncPluralName = "GrowthCoinTransactions"
    
    model.attributes(
      .index(fields: ["id"], name: nil),
      .index(fields: ["owner", "createdAt"], name: "growthCoinTransactionsByOwnerAndCreatedAt"),
      .index(fields: ["owner", "source", "createdAt"], name: "growthCoinTransactionsByOwnerAndSourceAndCreatedAt"),
      .index(fields: ["owner", "sourceEvent", "createdAt"], name: "growthCoinTransactionsByOwnerAndSourceEventAndCreatedAt"),
      .primaryKey(fields: [growthCoinTransaction.id])
    )
    
    model.fields(
      .field(growthCoinTransaction.id, is: .required, ofType: .string),
      .field(growthCoinTransaction.coinsAdded, is: .required, ofType: .int),
      .field(growthCoinTransaction.startBalance, is: .required, ofType: .int),
      .field(growthCoinTransaction.endBalance, is: .required, ofType: .int),
      .field(growthCoinTransaction.createdAt, is: .required, ofType: .dateTime),
      .field(growthCoinTransaction.source, is: .required, ofType: .enum(type: GrowthCoinTransactionSource.self)),
      .field(growthCoinTransaction.sourceEvent, is: .required, ofType: .enum(type: GrowthCoinTransactionSourceEvent.self)),
      .field(growthCoinTransaction.owner, is: .optional, ofType: .string),
      .field(growthCoinTransaction.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<GrowthCoinTransaction> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension GrowthCoinTransaction: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Default
  public typealias IdentifierProtocol = DefaultModelIdentifier<Self>
}
extension ModelPath where ModelType == GrowthCoinTransaction {
  public var id: FieldPath<String>   {
      string("id") 
    }
  public var coinsAdded: FieldPath<Int>   {
      int("coinsAdded") 
    }
  public var startBalance: FieldPath<Int>   {
      int("startBalance") 
    }
  public var endBalance: FieldPath<Int>   {
      int("endBalance") 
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