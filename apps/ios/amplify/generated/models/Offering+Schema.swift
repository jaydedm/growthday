// swiftlint:disable all
import Amplify
import Foundation

extension Offering {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case readableTitle
    case heading
    case image
    case description
    case redirectUrl
    case cta
    case media
    case type
    case products
    case overrides
    case offeringStackOfferings
    case offeringStackOrderBumps
    case offeringStackUpsellOfferings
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
      .index(fields: ["type"], name: "offeringsByType"),
      .primaryKey(fields: [offering.id])
    )
    
    model.fields(
      .field(offering.id, is: .required, ofType: .string),
      .field(offering.readableTitle, is: .required, ofType: .string),
      .field(offering.heading, is: .optional, ofType: .string),
      .field(offering.image, is: .optional, ofType: .embedded(type: CdnImage.self)),
      .field(offering.description, is: .optional, ofType: .string),
      .field(offering.redirectUrl, is: .optional, ofType: .string),
      .field(offering.cta, is: .optional, ofType: .string),
      .hasOne(offering.media, is: .optional, ofType: Asset.self, associatedFields: [Asset.keys.offering]),
      .field(offering.type, is: .optional, ofType: .enum(type: OfferingType.self)),
      .hasMany(offering.products, is: .optional, ofType: OfferingProduct.self, associatedFields: [OfferingProduct.keys.offering]),
      .field(offering.overrides, is: .optional, ofType: .embedded(type: OfferingOverrides.self)),
      .hasMany(offering.offeringStackOfferings, is: .optional, ofType: OfferingStack.self, associatedFields: [OfferingStack.keys.offering]),
      .hasMany(offering.offeringStackOrderBumps, is: .optional, ofType: OfferingStack.self, associatedFields: [OfferingStack.keys.orderBump]),
      .hasMany(offering.offeringStackUpsellOfferings, is: .optional, ofType: OfferingStackUpsell.self, associatedFields: [OfferingStackUpsell.keys.offering]),
      .field(offering.createdAt, is: .optional, isReadOnly: true, ofType: .dateTime),
      .field(offering.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<Offering> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension Offering: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Default
  public typealias IdentifierProtocol = DefaultModelIdentifier<Self>
}
extension ModelPath where ModelType == Offering {
  public var id: FieldPath<String>   {
      string("id") 
    }
  public var readableTitle: FieldPath<String>   {
      string("readableTitle") 
    }
  public var heading: FieldPath<String>   {
      string("heading") 
    }
  public var description: FieldPath<String>   {
      string("description") 
    }
  public var redirectUrl: FieldPath<String>   {
      string("redirectUrl") 
    }
  public var cta: FieldPath<String>   {
      string("cta") 
    }
  public var media: ModelPath<Asset>   {
      Asset.Path(name: "media", parent: self) 
    }
  public var products: ModelPath<OfferingProduct>   {
      OfferingProduct.Path(name: "products", isCollection: true, parent: self) 
    }
  public var offeringStackOfferings: ModelPath<OfferingStack>   {
      OfferingStack.Path(name: "offeringStackOfferings", isCollection: true, parent: self) 
    }
  public var offeringStackOrderBumps: ModelPath<OfferingStack>   {
      OfferingStack.Path(name: "offeringStackOrderBumps", isCollection: true, parent: self) 
    }
  public var offeringStackUpsellOfferings: ModelPath<OfferingStackUpsell>   {
      OfferingStackUpsell.Path(name: "offeringStackUpsellOfferings", isCollection: true, parent: self) 
    }
  public var createdAt: FieldPath<Temporal.DateTime>   {
      datetime("createdAt") 
    }
  public var updatedAt: FieldPath<Temporal.DateTime>   {
      datetime("updatedAt") 
    }
}