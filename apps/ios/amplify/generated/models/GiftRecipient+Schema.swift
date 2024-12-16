// swiftlint:disable all
import Amplify
import Foundation

extension GiftRecipient {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case firstName
    case lastName
    case email
    case stripePriceId
    case subscriptionId
    case createdAt
    case owner
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let giftRecipient = GiftRecipient.keys
    
    model.authRules = [
      rule(allow: .private, operations: [.read])
    ]
    
    model.listPluralName = "GiftRecipients"
    model.syncPluralName = "GiftRecipients"
    
    model.attributes(
      .index(fields: ["owner", "createdAt"], name: "giftRecipientsByOwnerAndCreatedAt"),
      .primaryKey(fields: [giftRecipient.id])
    )
    
    model.fields(
      .field(giftRecipient.id, is: .required, ofType: .string),
      .field(giftRecipient.firstName, is: .optional, ofType: .string),
      .field(giftRecipient.lastName, is: .optional, ofType: .string),
      .field(giftRecipient.email, is: .optional, ofType: .string),
      .field(giftRecipient.stripePriceId, is: .optional, ofType: .string),
      .field(giftRecipient.subscriptionId, is: .optional, ofType: .string),
      .field(giftRecipient.createdAt, is: .required, ofType: .dateTime),
      .field(giftRecipient.owner, is: .required, ofType: .string),
      .field(giftRecipient.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<GiftRecipient> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension GiftRecipient: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Default
  public typealias IdentifierProtocol = DefaultModelIdentifier<Self>
}
extension ModelPath where ModelType == GiftRecipient {
  public var id: FieldPath<String>   {
      string("id") 
    }
  public var firstName: FieldPath<String>   {
      string("firstName") 
    }
  public var lastName: FieldPath<String>   {
      string("lastName") 
    }
  public var email: FieldPath<String>   {
      string("email") 
    }
  public var stripePriceId: FieldPath<String>   {
      string("stripePriceId") 
    }
  public var subscriptionId: FieldPath<String>   {
      string("subscriptionId") 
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