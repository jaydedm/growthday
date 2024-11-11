// swiftlint:disable all
import Amplify
import Foundation

extension Product {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case readableTitle
    case title
    case source
    case frequency
    case stripePriceId
    case stripeProductId
    case productSku
    case subscriptionGroup
    case subscriptionGroupOrder
    case entitlement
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
      .index(fields: ["source"], name: "productsBySource"),
      .index(fields: ["stripePriceId"], name: "productsByStripePriceId"),
      .index(fields: ["productSku"], name: "productsByProductSku"),
      .index(fields: ["subscriptionGroup"], name: "productsBySubscriptionGroup"),
      .primaryKey(fields: [product.id])
    )
    
    model.fields(
      .field(product.id, is: .required, ofType: .string),
      .field(product.readableTitle, is: .required, ofType: .string),
      .field(product.title, is: .optional, ofType: .string),
      .field(product.source, is: .optional, ofType: .enum(type: ProductSource.self)),
      .field(product.frequency, is: .optional, ofType: .enum(type: ProductFrequency.self)),
      .field(product.stripePriceId, is: .optional, ofType: .string),
      .field(product.stripeProductId, is: .optional, ofType: .string),
      .field(product.productSku, is: .optional, ofType: .string),
      .field(product.subscriptionGroup, is: .optional, ofType: .enum(type: ProductSubscriptionGroup.self)),
      .field(product.subscriptionGroupOrder, is: .optional, ofType: .int),
      .field(product.entitlement, is: .optional, ofType: .embedded(type: ProductEntitlement.self)),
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
  public var readableTitle: FieldPath<String>   {
      string("readableTitle") 
    }
  public var title: FieldPath<String>   {
      string("title") 
    }
  public var stripePriceId: FieldPath<String>   {
      string("stripePriceId") 
    }
  public var stripeProductId: FieldPath<String>   {
      string("stripeProductId") 
    }
  public var productSku: FieldPath<String>   {
      string("productSku") 
    }
  public var subscriptionGroupOrder: FieldPath<Int>   {
      int("subscriptionGroupOrder") 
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