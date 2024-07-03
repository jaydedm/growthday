// swiftlint:disable all
import Amplify
import Foundation

extension Task {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case title
    case frequency
    case weekday
    case date
    case owner
    case completed
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let task = Task.keys
    
    model.authRules = [
      rule(allow: .public, provider: .iam, operations: [.read]),
      rule(allow: .public, provider: .apiKey, operations: [.read]),
      rule(allow: .private, operations: [.create, .update, .delete, .read]),
      rule(allow: .owner, ownerField: "owner", identityClaim: "cognito:username", provider: .userPools, operations: [.create, .update, .delete, .read])
    ]
    
    model.listPluralName = "Tasks"
    model.syncPluralName = "Tasks"
    
    model.attributes(
      .primaryKey(fields: [task.id])
    )
    
    model.fields(
      .field(task.id, is: .required, ofType: .string),
      .field(task.title, is: .required, ofType: .string),
      .field(task.frequency, is: .required, ofType: .enum(type: TaskFrequency.self)),
      .field(task.weekday, is: .optional, ofType: .int),
      .field(task.date, is: .required, ofType: .int),
      .field(task.owner, is: .optional, ofType: .string),
      .field(task.completed, is: .optional, ofType: .bool),
      .field(task.createdAt, is: .optional, isReadOnly: true, ofType: .dateTime),
      .field(task.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<Task> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension Task: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Default
  public typealias IdentifierProtocol = DefaultModelIdentifier<Self>
}
extension ModelPath where ModelType == Task {
  public var id: FieldPath<String>   {
      string("id") 
    }
  public var title: FieldPath<String>   {
      string("title") 
    }
  public var weekday: FieldPath<Int>   {
      int("weekday") 
    }
  public var date: FieldPath<Int>   {
      int("date") 
    }
  public var owner: FieldPath<String>   {
      string("owner") 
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