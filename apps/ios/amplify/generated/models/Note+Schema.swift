// swiftlint:disable all
import Amplify
import Foundation

extension Note {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case parentId
    case parentType
    case entityId
    case entityType
    case content
    case pinnedState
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
      .index(fields: ["owner", "parentId", "entityId"], name: nil),
      .index(fields: ["owner", "createdAt"], name: "notesByOwnerAndCreatedAt"),
      .index(fields: ["owner", "pinnedState"], name: "notesByOwnerAndPinnedState"),
      .primaryKey(fields: [note.owner, note.parentId, note.entityId])
    )
    
    model.fields(
      .field(note.parentId, is: .required, ofType: .string),
      .field(note.parentType, is: .optional, ofType: .enum(type: NoteParentType.self)),
      .field(note.entityId, is: .required, ofType: .string),
      .field(note.entityType, is: .optional, ofType: .enum(type: EntityType.self)),
      .field(note.content, is: .required, ofType: .string),
      .field(note.pinnedState, is: .optional, ofType: .enum(type: NotePinnedState.self)),
      .field(note.createdAt, is: .optional, ofType: .dateTime),
      .field(note.owner, is: .required, ofType: .string),
      .field(note.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<Note> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension Note: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Custom
  public typealias IdentifierProtocol = ModelIdentifier<Self, ModelIdentifierFormat.Custom>
}

extension Note.IdentifierProtocol {
  public static func identifier(owner: String,
      parentId: String,
      entityId: String) -> Self {
    .make(fields:[(name: "owner", value: owner), (name: "parentId", value: parentId), (name: "entityId", value: entityId)])
  }
}
extension ModelPath where ModelType == Note {
  public var parentId: FieldPath<String>   {
      string("parentId") 
    }
  public var entityId: FieldPath<String>   {
      string("entityId") 
    }
  public var content: FieldPath<String>   {
      string("content") 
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