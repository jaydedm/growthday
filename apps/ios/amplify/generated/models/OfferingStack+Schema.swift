// swiftlint:disable all
import Amplify
import Foundation

extension OfferingStack {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case readableTitle
    case offering
    case orderBump
    case upsell
    case campaign
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let offeringStack = OfferingStack.keys
    
    model.authRules = [
      rule(allow: .public, provider: .iam, operations: [.read]),
      rule(allow: .public, provider: .apiKey, operations: [.read]),
      rule(allow: .private, operations: [.read]),
      rule(allow: .groups, groupClaim: "cognito:groups", groups: ["content"], provider: .userPools, operations: [.create, .update, .delete, .read])
    ]
    
    model.listPluralName = "OfferingStacks"
    model.syncPluralName = "OfferingStacks"
    
    model.attributes(
      .primaryKey(fields: [offeringStack.id])
    )
    
    model.fields(
      .field(offeringStack.id, is: .required, ofType: .string),
      .field(offeringStack.readableTitle, is: .required, ofType: .string),
      .belongsTo(offeringStack.offering, is: .optional, ofType: Offering.self, targetNames: ["offeringId"]),
      .belongsTo(offeringStack.orderBump, is: .optional, ofType: Offering.self, targetNames: ["orderBumpId"]),
      .hasOne(offeringStack.upsell, is: .optional, ofType: OfferingStackUpsell.self, associatedFields: [OfferingStackUpsell.keys.offeringStack]),
      .hasMany(offeringStack.campaign, is: .optional, ofType: Campaign.self, associatedFields: [Campaign.keys.offeringStack]),
      .field(offeringStack.createdAt, is: .optional, isReadOnly: true, ofType: .dateTime),
      .field(offeringStack.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<OfferingStack> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension OfferingStack: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Default
  public typealias IdentifierProtocol = DefaultModelIdentifier<Self>
}
extension ModelPath where ModelType == OfferingStack {
  public var id: FieldPath<String>   {
      string("id") 
    }
  public var readableTitle: FieldPath<String>   {
      string("readableTitle") 
    }
  public var offering: ModelPath<Offering>   {
      Offering.Path(name: "offering", parent: self) 
    }
  public var orderBump: ModelPath<Offering>   {
      Offering.Path(name: "orderBump", parent: self) 
    }
  public var upsell: ModelPath<OfferingStackUpsell>   {
      OfferingStackUpsell.Path(name: "upsell", parent: self) 
    }
  public var campaign: ModelPath<Campaign>   {
      Campaign.Path(name: "campaign", isCollection: true, parent: self) 
    }
  public var createdAt: FieldPath<Temporal.DateTime>   {
      datetime("createdAt") 
    }
  public var updatedAt: FieldPath<Temporal.DateTime>   {
      datetime("updatedAt") 
    }
}