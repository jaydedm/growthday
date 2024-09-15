// swiftlint:disable all
import Amplify
import Foundation

extension LeaderboardDashboardStreak {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case leaderboard
    case dashboardStreak
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let leaderboardDashboardStreak = LeaderboardDashboardStreak.keys
    
    model.authRules = [
      rule(allow: .private, operations: [.read]),
      rule(allow: .owner, ownerField: "owner", identityClaim: "cognito:username", provider: .userPools, operations: [.read])
    ]
    
    model.listPluralName = "LeaderboardDashboardStreaks"
    model.syncPluralName = "LeaderboardDashboardStreaks"
    
    model.attributes(
      .primaryKey(fields: [leaderboardDashboardStreak.id])
    )
    
    model.fields(
      .field(leaderboardDashboardStreak.id, is: .required, ofType: .string),
      .belongsTo(leaderboardDashboardStreak.leaderboard, is: .optional, ofType: Leaderboard.self, targetNames: ["owner", "month"]),
      .belongsTo(leaderboardDashboardStreak.dashboardStreak, is: .optional, ofType: DashboardStreak.self, targetNames: ["dashboardStreakId"]),
      .field(leaderboardDashboardStreak.createdAt, is: .optional, isReadOnly: true, ofType: .dateTime),
      .field(leaderboardDashboardStreak.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<LeaderboardDashboardStreak> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension LeaderboardDashboardStreak: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Default
  public typealias IdentifierProtocol = DefaultModelIdentifier<Self>
}
extension ModelPath where ModelType == LeaderboardDashboardStreak {
  public var id: FieldPath<String>   {
      string("id") 
    }
  public var leaderboard: ModelPath<Leaderboard>   {
      Leaderboard.Path(name: "leaderboard", parent: self) 
    }
  public var dashboardStreak: ModelPath<DashboardStreak>   {
      DashboardStreak.Path(name: "dashboardStreak", parent: self) 
    }
  public var createdAt: FieldPath<Temporal.DateTime>   {
      datetime("createdAt") 
    }
  public var updatedAt: FieldPath<Temporal.DateTime>   {
      datetime("updatedAt") 
    }
}