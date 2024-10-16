// swiftlint:disable all
import Amplify
import Foundation

extension OfferingProduct {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case offering
    case product
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let offeringProduct = OfferingProduct.keys
    
    model.authRules = [
      rule(allow: .public, provider: .iam, operations: [.read]),
      rule(allow: .public, provider: .apiKey, operations: [.read]),
      rule(allow: .private, operations: [.read]),
      rule(allow: .groups, groupClaim: "cognito:groups", groups: ["content"], provider: .userPools, operations: [.create, .update, .delete, .read])
    ]
    
    model.listPluralName = "OfferingProducts"
    model.syncPluralName = "OfferingProducts"
    
    model.attributes(
      .primaryKey(fields: [offeringProduct.id])
    )
    
    model.fields(
      .field(offeringProduct.id, is: .required, ofType: .string),
      .belongsTo(offeringProduct.offering, is: .optional, ofType: Offering.self, targetNames: ["offeringId"]),
      .belongsTo(offeringProduct.product, is: .optional, ofType: Product.self, targetNames: ["productId"]),
      .field(offeringProduct.createdAt, is: .optional, isReadOnly: true, ofType: .dateTime),
      .field(offeringProduct.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<OfferingProduct> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension OfferingProduct: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Default
  public typealias IdentifierProtocol = DefaultModelIdentifier<Self>
}
extension ModelPath where ModelType == OfferingProduct {
  public var id: FieldPath<String>   {
      string("id") 
    }
  public var offering: ModelPath<Offering>   {
      Offering.Path(name: "offering", parent: self) 
    }
  public var product: ModelPath<Product>   {
      Product.Path(name: "product", parent: self) 
    }
  public var createdAt: FieldPath<Temporal.DateTime>   {
      datetime("createdAt") 
    }
  public var updatedAt: FieldPath<Temporal.DateTime>   {
      datetime("updatedAt") 
    }
}