// swiftlint:disable all
import Amplify
import Foundation

extension Product {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case name
    case description
    case productNamespace
    case store
    case productCategory
    case billingInterval
    case businessUnit
    case priceId
    case productId
    case subscriptionGroup
    case entitlements
    case offerings
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let product = Product.keys
    
    model.authRules = [
      rule(allow: .public, provider: .iam, operations: [.read]),
      rule(allow: .public, provider: .apiKey, operations: [.read]),
      rule(allow: .private, operations: [.read]),
      rule(allow: .groups, groupClaim: "cognito:groups", groups: ["content"], provider: .userPools, operations: [.create, .update, .delete, .read])
    ]
    
    model.listPluralName = "Products"
    model.syncPluralName = "Products"
    
    model.attributes(
      .index(fields: ["store", "subscriptionGroup"], name: "productsByStoreAndSubscriptionGroup"),
      .index(fields: ["productId", "store", "priceId"], name: "productsByProductIdAndStoreAndPriceId"),
      .primaryKey(fields: [product.id])
    )
    
    model.fields(
      .field(product.id, is: .required, ofType: .string),
      .field(product.name, is: .required, ofType: .string),
      .field(product.description, is: .optional, ofType: .string),
      .field(product.productNamespace, is: .required, ofType: .string),
      .field(product.store, is: .optional, ofType: .enum(type: ProductStore.self)),
      .field(product.productCategory, is: .optional, ofType: .string),
      .field(product.billingInterval, is: .optional, ofType: .enum(type: ProductBillingInterval.self)),
      .field(product.businessUnit, is: .optional, ofType: .enum(type: ProductBusinessUnit.self)),
      .field(product.priceId, is: .optional, ofType: .string),
      .field(product.productId, is: .required, ofType: .string),
      .field(product.subscriptionGroup, is: .optional, ofType: .enum(type: ProductSubscriptionGroup.self)),
      .field(product.entitlements, is: .optional, ofType: .embeddedCollection(of: EntitlementCustomType.self)),
      .hasMany(product.offerings, is: .optional, ofType: OfferingProduct.self, associatedFields: [OfferingProduct.keys.product]),
      .field(product.createdAt, is: .optional, isReadOnly: true, ofType: .dateTime),
      .field(product.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<Product> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension Product: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Default
  public typealias IdentifierProtocol = DefaultModelIdentifier<Self>
}
extension ModelPath where ModelType == Product {
  public var id: FieldPath<String>   {
      string("id") 
    }
  public var name: FieldPath<String>   {
      string("name") 
    }
  public var description: FieldPath<String>   {
      string("description") 
    }
  public var productNamespace: FieldPath<String>   {
      string("productNamespace") 
    }
  public var productCategory: FieldPath<String>   {
      string("productCategory") 
    }
  public var priceId: FieldPath<String>   {
      string("priceId") 
    }
  public var productId: FieldPath<String>   {
      string("productId") 
    }
  public var offerings: ModelPath<OfferingProduct>   {
      OfferingProduct.Path(name: "offerings", isCollection: true, parent: self) 
    }
  public var createdAt: FieldPath<Temporal.DateTime>   {
      datetime("createdAt") 
    }
  public var updatedAt: FieldPath<Temporal.DateTime>   {
      datetime("updatedAt") 
    }
}