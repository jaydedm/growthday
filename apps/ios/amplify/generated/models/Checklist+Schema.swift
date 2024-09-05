// swiftlint:disable all
import Amplify
import Foundation

extension Checklist {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case owner
    case date
    case items
    case started
    case completed
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let checklist = Checklist.keys
    
    model.authRules = [
      rule(allow: .owner, ownerField: "owner", identityClaim: "cognito:username", provider: .userPools, operations: [.create, .update, .delete, .read])
    ]
    
    model.listPluralName = "Checklists"
    model.syncPluralName = "Checklists"
    
    model.attributes(
      .index(fields: ["owner", "date"], name: nil),
      .primaryKey(fields: [checklist.owner, checklist.date])
    )
    
    model.fields(
      .field(checklist.owner, is: .required, ofType: .string),
      .field(checklist.date, is: .required, ofType: .date),
      .field(checklist.items, is: .optional, ofType: .embeddedCollection(of: ItemCompletion.self)),
      .field(checklist.started, is: .optional, ofType: .bool),
      .field(checklist.completed, is: .optional, ofType: .bool),
      .field(checklist.createdAt, is: .optional, isReadOnly: true, ofType: .dateTime),
      .field(checklist.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<Checklist> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension Checklist: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Custom
  public typealias IdentifierProtocol = ModelIdentifier<Self, ModelIdentifierFormat.Custom>
}

extension Checklist.IdentifierProtocol {
  public static func identifier(owner: String,
      date: Temporal.Date) -> Self {
    .make(fields:[(name: "owner", value: owner), (name: "date", value: date)])
  }
}
extension ModelPath where ModelType == Checklist {
  public var owner: FieldPath<String>   {
      string("owner") 
    }
  public var date: FieldPath<Temporal.Date>   {
      date("date") 
    }
  public var started: FieldPath<Bool>   {
      bool("started") 
    }
  public var completed: FieldPath<Bool>   {
      bool("completed") 
    }
  public var createdAt: FieldPath<Temporal.DateTime>   {
      datetime("createdAt") 
    }
  public var updatedAt: FieldPath<Temporal.DateTime>   {
      datetime("updatedAt") 
    }
}