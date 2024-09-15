// swiftlint:disable all
import Amplify
import Foundation

extension DashboardStreak {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case startDate
    case lastActiveDate
    case count
    case owner
    case leaderboards
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let dashboardStreak = DashboardStreak.keys
    
    model.authRules = [
      rule(allow: .owner, ownerField: "owner", identityClaim: "cognito:username", provider: .userPools, operations: [.read])
    ]
    
    model.listPluralName = "DashboardStreaks"
    model.syncPluralName = "DashboardStreaks"
    
    model.attributes(
      .index(fields: ["owner", "lastActiveDate"], name: "dashboardStreaksByOwnerAndLastActiveDate"),
      .primaryKey(fields: [dashboardStreak.id])
    )
    
    model.fields(
      .field(dashboardStreak.id, is: .required, ofType: .string),
      .field(dashboardStreak.startDate, is: .required, ofType: .date),
      .field(dashboardStreak.lastActiveDate, is: .required, ofType: .date),
      .field(dashboardStreak.count, is: .required, ofType: .int),
      .field(dashboardStreak.owner, is: .required, ofType: .string),
      .hasMany(dashboardStreak.leaderboards, is: .optional, ofType: LeaderboardDashboardStreak.self, associatedFields: [LeaderboardDashboardStreak.keys.dashboardStreak]),
      .field(dashboardStreak.createdAt, is: .optional, isReadOnly: true, ofType: .dateTime),
      .field(dashboardStreak.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<DashboardStreak> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension DashboardStreak: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Default
  public typealias IdentifierProtocol = DefaultModelIdentifier<Self>
}
extension ModelPath where ModelType == DashboardStreak {
  public var id: FieldPath<String>   {
      string("id") 
    }
  public var startDate: FieldPath<Temporal.Date>   {
      date("startDate") 
    }
  public var lastActiveDate: FieldPath<Temporal.Date>   {
      date("lastActiveDate") 
    }
  public var count: FieldPath<Int>   {
      int("count") 
    }
  public var owner: FieldPath<String>   {
      string("owner") 
    }
  public var leaderboards: ModelPath<LeaderboardDashboardStreak>   {
      LeaderboardDashboardStreak.Path(name: "leaderboards", isCollection: true, parent: self) 
    }
  public var createdAt: FieldPath<Temporal.DateTime>   {
      datetime("createdAt") 
    }
  public var updatedAt: FieldPath<Temporal.DateTime>   {
      datetime("updatedAt") 
    }
}