// swiftlint:disable all
import Amplify
import Foundation

extension DashboardCard {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case date
    case children
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let dashboardCard = DashboardCard.keys
    
    model.authRules = [
      rule(allow: .public, provider: .iam, operations: [.read]),
      rule(allow: .public, provider: .apiKey, operations: [.read]),
      rule(allow: .private, operations: [.read]),
      rule(allow: .groups, groupClaim: "cognito:groups", groups: ["content"], provider: .userPools, operations: [.create, .update, .delete, .read])
    ]
    
    model.listPluralName = "DashboardCards"
    model.syncPluralName = "DashboardCards"
    
    model.attributes(
      .index(fields: ["date"], name: nil),
      .primaryKey(fields: [dashboardCard.date])
    )
    
    model.fields(
      .field(dashboardCard.date, is: .required, ofType: .date),
      .hasMany(dashboardCard.children, is: .optional, ofType: DashboardCardItem.self, associatedFields: [DashboardCardItem.keys.parent]),
      .field(dashboardCard.createdAt, is: .optional, isReadOnly: true, ofType: .dateTime),
      .field(dashboardCard.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<DashboardCard> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension DashboardCard: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Custom
  public typealias IdentifierProtocol = ModelIdentifier<Self, ModelIdentifierFormat.Custom>
}

extension DashboardCard.IdentifierProtocol {
  public static func identifier(date: Temporal.Date) -> Self {
    .make(fields:[(name: "date", value: date)])
  }
}
extension ModelPath where ModelType == DashboardCard {
  public var date: FieldPath<Temporal.Date>   {
      date("date") 
    }
  public var children: ModelPath<DashboardCardItem>   {
      DashboardCardItem.Path(name: "children", isCollection: true, parent: self) 
    }
  public var createdAt: FieldPath<Temporal.DateTime>   {
      datetime("createdAt") 
    }
  public var updatedAt: FieldPath<Temporal.DateTime>   {
      datetime("updatedAt") 
    }
}