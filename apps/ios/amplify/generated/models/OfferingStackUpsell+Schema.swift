// swiftlint:disable all
import Amplify
import Foundation

extension OfferingStackUpsell {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case offering
    case upsellYesParent
    case upsellYes
    case upsellNoParent
    case upsellNo
    case offeringStack
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let offeringStackUpsell = OfferingStackUpsell.keys
    
    model.authRules = [
      rule(allow: .public, provider: .iam, operations: [.read]),
      rule(allow: .public, provider: .apiKey, operations: [.read]),
      rule(allow: .private, operations: [.read]),
      rule(allow: .groups, groupClaim: "cognito:groups", groups: ["content"], provider: .userPools, operations: [.create, .update, .delete, .read])
    ]
    
    model.listPluralName = "OfferingStackUpsells"
    model.syncPluralName = "OfferingStackUpsells"
    
    model.attributes(
      .primaryKey(fields: [offeringStackUpsell.id])
    )
    
    model.fields(
      .field(offeringStackUpsell.id, is: .required, ofType: .string),
      .belongsTo(offeringStackUpsell.offering, is: .optional, ofType: Offering.self, targetNames: ["offeringId"]),
      .belongsTo(offeringStackUpsell.upsellYesParent, is: .optional, ofType: OfferingStackUpsell.self, targetNames: ["upsellYesId"]),
      .hasOne(offeringStackUpsell.upsellYes, is: .optional, ofType: OfferingStackUpsell.self, associatedFields: [OfferingStackUpsell.keys.upsellYesParent]),
      .belongsTo(offeringStackUpsell.upsellNoParent, is: .optional, ofType: OfferingStackUpsell.self, targetNames: ["upsellNoId"]),
      .hasOne(offeringStackUpsell.upsellNo, is: .optional, ofType: OfferingStackUpsell.self, associatedFields: [OfferingStackUpsell.keys.upsellNoParent]),
      .belongsTo(offeringStackUpsell.offeringStack, is: .optional, ofType: OfferingStack.self, targetNames: ["offeringStackId"]),
      .field(offeringStackUpsell.createdAt, is: .optional, isReadOnly: true, ofType: .dateTime),
      .field(offeringStackUpsell.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<OfferingStackUpsell> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension OfferingStackUpsell: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Default
  public typealias IdentifierProtocol = DefaultModelIdentifier<Self>
}
extension ModelPath where ModelType == OfferingStackUpsell {
  public var id: FieldPath<String>   {
      string("id") 
    }
  public var offering: ModelPath<Offering>   {
      Offering.Path(name: "offering", parent: self) 
    }
  public var upsellYesParent: ModelPath<OfferingStackUpsell>   {
      OfferingStackUpsell.Path(name: "upsellYesParent", parent: self) 
    }
  public var upsellYes: ModelPath<OfferingStackUpsell>   {
      OfferingStackUpsell.Path(name: "upsellYes", parent: self) 
    }
  public var upsellNoParent: ModelPath<OfferingStackUpsell>   {
      OfferingStackUpsell.Path(name: "upsellNoParent", parent: self) 
    }
  public var upsellNo: ModelPath<OfferingStackUpsell>   {
      OfferingStackUpsell.Path(name: "upsellNo", parent: self) 
    }
  public var offeringStack: ModelPath<OfferingStack>   {
      OfferingStack.Path(name: "offeringStack", parent: self) 
    }
  public var createdAt: FieldPath<Temporal.DateTime>   {
      datetime("createdAt") 
    }
  public var updatedAt: FieldPath<Temporal.DateTime>   {
      datetime("updatedAt") 
    }
}