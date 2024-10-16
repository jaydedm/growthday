// swiftlint:disable all
import Amplify
import Foundation

extension Product {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case title
    case frequency
    case stripePriceId
    case stripeProductId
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
      .index(fields: ["stripePriceId"], name: nil),
      .primaryKey(fields: [product.stripePriceId])
    )
    
    model.fields(
      .field(product.title, is: .optional, ofType: .string),
      .field(product.frequency, is: .optional, ofType: .enum(type: ProductFrequency.self)),
      .field(product.stripePriceId, is: .required, ofType: .string),
      .field(product.stripeProductId, is: .required, ofType: .string),
      .hasMany(product.offerings, is: .optional, ofType: OfferingProduct.self, associatedFields: [OfferingProduct.keys.product]),
      .field(product.createdAt, is: .optional, isReadOnly: true, ofType: .dateTime),
      .field(product.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<Product> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension Product: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Custom
  public typealias IdentifierProtocol = ModelIdentifier<Self, ModelIdentifierFormat.Custom>
}

extension Product.IdentifierProtocol {
  public static func identifier(stripePriceId: String) -> Self {
    .make(fields:[(name: "stripePriceId", value: stripePriceId)])
  }
}
extension ModelPath where ModelType == Product {
  public var title: FieldPath<String>   {
      string("title") 
    }
  public var stripePriceId: FieldPath<String>   {
      string("stripePriceId") 
    }
  public var stripeProductId: FieldPath<String>   {
      string("stripeProductId") 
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