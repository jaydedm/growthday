// swiftlint:disable all
import Amplify
import Foundation

extension Journal {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case owner
    case images
    case datetime
    case journalType
    case customPrompts
    case responses
    case parentId
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let journal = Journal.keys
    
    model.authRules = [
      rule(allow: .owner, ownerField: "owner", identityClaim: "cognito:username", provider: .userPools, operations: [.create, .update, .delete, .read])
    ]
    
    model.listPluralName = "Journals"
    model.syncPluralName = "Journals"
    
    model.attributes(
      .index(fields: ["owner", "datetime"], name: "byOwner"),
      .index(fields: ["journalType", "datetime"], name: "byType"),
      .index(fields: ["parentId", "datetime"], name: "byParentId"),
      .primaryKey(fields: [journal.id])
    )
    
    model.fields(
      .field(journal.id, is: .required, ofType: .string),
      .field(journal.owner, is: .optional, ofType: .string),
      .field(journal.images, is: .optional, ofType: .embeddedCollection(of: JournalImage.self)),
      .field(journal.datetime, is: .required, ofType: .dateTime),
      .field(journal.journalType, is: .required, ofType: .enum(type: JournalType.self)),
      .field(journal.customPrompts, is: .optional, ofType: .embeddedCollection(of: String.self)),
      .field(journal.responses, is: .optional, ofType: .embeddedCollection(of: String.self)),
      .field(journal.parentId, is: .optional, ofType: .string),
      .field(journal.createdAt, is: .optional, isReadOnly: true, ofType: .dateTime),
      .field(journal.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<Journal> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension Journal: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Default
  public typealias IdentifierProtocol = DefaultModelIdentifier<Self>
}
extension ModelPath where ModelType == Journal {
  public var id: FieldPath<String>   {
      string("id") 
    }
  public var owner: FieldPath<String>   {
      string("owner") 
    }
  public var datetime: FieldPath<Temporal.DateTime>   {
      datetime("datetime") 
    }
  public var customPrompts: FieldPath<String>   {
      string("customPrompts") 
    }
  public var responses: FieldPath<String>   {
      string("responses") 
    }
  public var parentId: FieldPath<String>   {
      string("parentId") 
    }
  public var createdAt: FieldPath<Temporal.DateTime>   {
      datetime("createdAt") 
    }
  public var updatedAt: FieldPath<Temporal.DateTime>   {
      datetime("updatedAt") 
    }
}