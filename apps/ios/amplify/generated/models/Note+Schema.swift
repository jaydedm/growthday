// swiftlint:disable all
import Amplify
import Foundation

extension Note {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case content
    case pinned
    case entityPosition
    case parentType
    case parentId
    case entityId
    case entityType
    case createdAt
    case owner
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let note = Note.keys
    
    model.authRules = [
      rule(allow: .owner, ownerField: "owner", identityClaim: "cognito:username", provider: .userPools, operations: [.create, .update, .delete, .read])
    ]
    
    model.listPluralName = "Notes"
    model.syncPluralName = "Notes"
    
    model.attributes(
      .index(fields: ["parentId", "createdAt"], name: "byParentId"),
      .index(fields: ["entityId", "createdAt"], name: "byEntityId"),
      .index(fields: ["owner", "createdAt"], name: "byOwner"),
      .primaryKey(fields: [note.id])
    )
    
    model.fields(
      .field(note.id, is: .required, ofType: .string),
      .field(note.content, is: .required, ofType: .string),
      .field(note.pinned, is: .required, ofType: .bool),
      .field(note.entityPosition, is: .optional, ofType: .int),
      .field(note.parentType, is: .optional, ofType: .enum(type: NoteParentType.self)),
      .field(note.parentId, is: .optional, ofType: .string),
      .field(note.entityId, is: .required, ofType: .string),
      .field(note.entityType, is: .optional, ofType: .enum(type: EntityType.self)),
      .field(note.createdAt, is: .required, ofType: .dateTime),
      .field(note.owner, is: .optional, ofType: .string),
      .field(note.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<Note> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension Note: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Default
  public typealias IdentifierProtocol = DefaultModelIdentifier<Self>
}
extension ModelPath where ModelType == Note {
  public var id: FieldPath<String>   {
      string("id") 
    }
  public var content: FieldPath<String>   {
      string("content") 
    }
  public var pinned: FieldPath<Bool>   {
      bool("pinned") 
    }
  public var entityPosition: FieldPath<Int>   {
      int("entityPosition") 
    }
  public var parentId: FieldPath<String>   {
      string("parentId") 
    }
  public var entityId: FieldPath<String>   {
      string("entityId") 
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