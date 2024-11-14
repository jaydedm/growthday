// swiftlint:disable all
import Amplify
import Foundation

extension Message {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case content
    case mediaPosition
    case metadata
    case room
    case type
    case pinnedState
    case isEdited
    case author
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let message = Message.keys
    
    model.authRules = [
      rule(allow: .private, operations: [.read]),
      rule(allow: .groups, groupClaim: "cognito:groups", groups: ["content"], provider: .userPools, operations: [.create, .update, .delete, .read]),
      rule(allow: .owner, ownerField: "owner", identityClaim: "cognito:username", provider: .userPools, operations: [.delete, .update])
    ]
    
    model.listPluralName = "Messages"
    model.syncPluralName = "Messages"
    
    model.attributes(
      .index(fields: ["roomId", "createdAt"], name: "messagesByRoomIdAndCreatedAt"),
      .index(fields: ["roomId", "mediaPosition"], name: "messagesByRoomIdAndMediaPosition"),
      .index(fields: ["roomId", "pinnedState"], name: "messagesByRoomIdAndPinnedState"),
      .primaryKey(fields: [message.id])
    )
    
    model.fields(
      .field(message.id, is: .required, ofType: .string),
      .field(message.content, is: .required, ofType: .string),
      .field(message.mediaPosition, is: .required, ofType: .int),
      .field(message.metadata, is: .optional, ofType: .string),
      .belongsTo(message.room, is: .optional, ofType: ChatRoom.self, targetNames: ["roomId"]),
      .field(message.type, is: .required, ofType: .enum(type: MessageType.self)),
      .field(message.pinnedState, is: .optional, ofType: .enum(type: MessagePinnedState.self)),
      .field(message.isEdited, is: .optional, ofType: .bool),
      .belongsTo(message.author, is: .optional, ofType: UserProfile.self, targetNames: ["owner"]),
      .field(message.createdAt, is: .optional, ofType: .dateTime),
      .field(message.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<Message> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension Message: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Default
  public typealias IdentifierProtocol = DefaultModelIdentifier<Self>
}
extension ModelPath where ModelType == Message {
  public var id: FieldPath<String>   {
      string("id") 
    }
  public var content: FieldPath<String>   {
      string("content") 
    }
  public var mediaPosition: FieldPath<Int>   {
      int("mediaPosition") 
    }
  public var metadata: FieldPath<String>   {
      string("metadata") 
    }
  public var room: ModelPath<ChatRoom>   {
      ChatRoom.Path(name: "room", parent: self) 
    }
  public var isEdited: FieldPath<Bool>   {
      bool("isEdited") 
    }
  public var author: ModelPath<UserProfile>   {
      UserProfile.Path(name: "author", parent: self) 
    }
  public var createdAt: FieldPath<Temporal.DateTime>   {
      datetime("createdAt") 
    }
  public var updatedAt: FieldPath<Temporal.DateTime>   {
      datetime("updatedAt") 
    }
}