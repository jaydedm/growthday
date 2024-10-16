// swiftlint:disable all
import Amplify
import Foundation

extension Offering {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case title
    case slugId
    case isDefault
    case image
    case description
    case cta
    case products
    case features
    case overrides
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let offering = Offering.keys
    
    model.authRules = [
      rule(allow: .public, provider: .iam, operations: [.read]),
      rule(allow: .public, provider: .apiKey, operations: [.read]),
      rule(allow: .private, operations: [.read]),
      rule(allow: .groups, groupClaim: "cognito:groups", groups: ["content"], provider: .userPools, operations: [.create, .update, .delete, .read])
    ]
    
    model.listPluralName = "Offerings"
    model.syncPluralName = "Offerings"
    
    model.attributes(
      .index(fields: ["slugId"], name: nil),
      .primaryKey(fields: [offering.slugId])
    )
    
    model.fields(
      .field(offering.title, is: .optional, ofType: .string),
      .field(offering.slugId, is: .required, ofType: .string),
      .field(offering.isDefault, is: .optional, ofType: .bool),
      .field(offering.image, is: .optional, ofType: .embedded(type: OfferingImage.self)),
      .field(offering.description, is: .optional, ofType: .string),
      .field(offering.cta, is: .optional, ofType: .string),
      .hasMany(offering.products, is: .optional, ofType: OfferingProduct.self, associatedFields: [OfferingProduct.keys.offering]),
      .field(offering.features, is: .optional, ofType: .embeddedCollection(of: OfferingFeature.self)),
      .field(offering.overrides, is: .optional, ofType: .embedded(type: OfferingOverrides.self)),
      .field(offering.createdAt, is: .optional, isReadOnly: true, ofType: .dateTime),
      .field(offering.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<Offering> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension Offering: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Custom
  public typealias IdentifierProtocol = ModelIdentifier<Self, ModelIdentifierFormat.Custom>
}

extension Offering.IdentifierProtocol {
  public static func identifier(slugId: String) -> Self {
    .make(fields:[(name: "slugId", value: slugId)])
  }
}
extension ModelPath where ModelType == Offering {
  public var title: FieldPath<String>   {
      string("title") 
    }
  public var slugId: FieldPath<String>   {
      string("slugId") 
    }
  public var isDefault: FieldPath<Bool>   {
      bool("isDefault") 
    }
  public var description: FieldPath<String>   {
      string("description") 
    }
  public var cta: FieldPath<String>   {
      string("cta") 
    }
  public var products: ModelPath<OfferingProduct>   {
      OfferingProduct.Path(name: "products", isCollection: true, parent: self) 
    }
  public var createdAt: FieldPath<Temporal.DateTime>   {
      datetime("createdAt") 
    }
  public var updatedAt: FieldPath<Temporal.DateTime>   {
      datetime("updatedAt") 
    }
}