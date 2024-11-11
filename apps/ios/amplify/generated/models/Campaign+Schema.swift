// swiftlint:disable all
import Amplify
import Foundation

extension Campaign {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case readableTitle
    case isDefault
    case offeringStack
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let campaign = Campaign.keys
    
    model.authRules = [
      rule(allow: .public, provider: .iam, operations: [.read]),
      rule(allow: .public, provider: .apiKey, operations: [.read]),
      rule(allow: .private, operations: [.read]),
      rule(allow: .groups, groupClaim: "cognito:groups", groups: ["content"], provider: .userPools, operations: [.create, .update, .delete, .read])
    ]
    
    model.listPluralName = "Campaigns"
    model.syncPluralName = "Campaigns"
    
    model.attributes(
      .primaryKey(fields: [campaign.id])
    )
    
    model.fields(
      .field(campaign.id, is: .required, ofType: .string),
      .field(campaign.readableTitle, is: .required, ofType: .string),
      .field(campaign.isDefault, is: .optional, ofType: .bool),
      .belongsTo(campaign.offeringStack, is: .optional, ofType: OfferingStack.self, targetNames: ["offeringStackId"]),
      .field(campaign.createdAt, is: .optional, isReadOnly: true, ofType: .dateTime),
      .field(campaign.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<Campaign> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension Campaign: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Default
  public typealias IdentifierProtocol = DefaultModelIdentifier<Self>
}
extension ModelPath where ModelType == Campaign {
  public var id: FieldPath<String>   {
      string("id") 
    }
  public var readableTitle: FieldPath<String>   {
      string("readableTitle") 
    }
  public var isDefault: FieldPath<Bool>   {
      bool("isDefault") 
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