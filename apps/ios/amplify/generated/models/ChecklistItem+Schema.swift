// swiftlint:disable all
import Amplify
import Foundation

extension ChecklistItem {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case owner
    case title
    case frequency
    case date
    case endDate
    case weekday
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let checklistItem = ChecklistItem.keys
    
    model.authRules = [
      rule(allow: .owner, ownerField: "owner", identityClaim: "cognito:username", provider: .userPools, operations: [.create, .update, .delete, .read])
    ]
    
    model.listPluralName = "ChecklistItems"
    model.syncPluralName = "ChecklistItems"
    
    model.attributes(
      .index(fields: ["owner", "date"], name: "checklistItemsByOwnerAndDate"),
      .index(fields: ["owner", "frequency", "weekday"], name: "checklistItemsByOwnerAndFrequencyAndWeekday"),
      .primaryKey(fields: [checklistItem.id])
    )
    
    model.fields(
      .field(checklistItem.id, is: .required, ofType: .string),
      .field(checklistItem.owner, is: .required, ofType: .string),
      .field(checklistItem.title, is: .required, ofType: .string),
      .field(checklistItem.frequency, is: .required, ofType: .enum(type: ItemFrequency.self)),
      .field(checklistItem.date, is: .required, ofType: .string),
      .field(checklistItem.endDate, is: .optional, ofType: .string),
      .field(checklistItem.weekday, is: .required, ofType: .enum(type: DayOfWeek.self)),
      .field(checklistItem.createdAt, is: .optional, isReadOnly: true, ofType: .dateTime),
      .field(checklistItem.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<ChecklistItem> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension ChecklistItem: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Default
  public typealias IdentifierProtocol = DefaultModelIdentifier<Self>
}
extension ModelPath where ModelType == ChecklistItem {
  public var id: FieldPath<String>   {
      string("id") 
    }
  public var owner: FieldPath<String>   {
      string("owner") 
    }
  public var title: FieldPath<String>   {
      string("title") 
    }
  public var date: FieldPath<String>   {
      string("date") 
    }
  public var endDate: FieldPath<String>   {
      string("endDate") 
    }
  public var createdAt: FieldPath<Temporal.DateTime>   {
      datetime("createdAt") 
    }
  public var updatedAt: FieldPath<Temporal.DateTime>   {
      datetime("updatedAt") 
    }
}