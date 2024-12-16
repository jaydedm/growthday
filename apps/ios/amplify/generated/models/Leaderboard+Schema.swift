// swiftlint:disable all
import Amplify
import Foundation

extension Leaderboard {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case highestStreakCountAndTotalCoinsCount
    case totalStreaksCount
    case highestStreakCount
    case totalCoinsCount
    case totalReferralsCount
    case totalLeadsCount
    case month
    case ranking
    case owner
    case profile
    case dashboardStreaks
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let leaderboard = Leaderboard.keys
    
    model.authRules = [
      rule(allow: .private, operations: [.read]),
      rule(allow: .owner, ownerField: "owner", identityClaim: "cognito:username", provider: .userPools, operations: [.read])
    ]
    
    model.listPluralName = "Leaderboards"
    model.syncPluralName = "Leaderboards"
    
    model.attributes(
      .index(fields: ["owner", "month"], name: nil),
      .index(fields: ["month", "highestStreakCountAndTotalCoinsCount"], name: "leaderboardsByMonthAndHighestStreakCountAndTotalCoinsCount"),
      .index(fields: ["month", "totalCoinsCount"], name: "leaderboardsByMonthAndTotalCoinsCount"),
      .index(fields: ["month", "totalReferralsCount"], name: "leaderboardsByMonthAndTotalReferralsCount"),
      .primaryKey(fields: [leaderboard.owner, leaderboard.month])
    )
    
    model.fields(
      .field(leaderboard.highestStreakCountAndTotalCoinsCount, is: .required, ofType: .string),
      .field(leaderboard.totalStreaksCount, is: .required, ofType: .int),
      .field(leaderboard.highestStreakCount, is: .required, ofType: .int),
      .field(leaderboard.totalCoinsCount, is: .required, ofType: .int),
      .field(leaderboard.totalReferralsCount, is: .required, ofType: .int),
      .field(leaderboard.totalLeadsCount, is: .optional, ofType: .int),
      .field(leaderboard.month, is: .required, ofType: .string),
      .field(leaderboard.ranking, is: .optional, ofType: .int),
      .field(leaderboard.owner, is: .required, ofType: .string),
      .belongsTo(leaderboard.profile, is: .optional, ofType: UserProfile.self, targetNames: ["userProfileId"]),
      .hasMany(leaderboard.dashboardStreaks, is: .optional, ofType: LeaderboardDashboardStreak.self, associatedFields: [LeaderboardDashboardStreak.keys.leaderboard]),
      .field(leaderboard.createdAt, is: .optional, isReadOnly: true, ofType: .dateTime),
      .field(leaderboard.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<Leaderboard> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension Leaderboard: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Custom
  public typealias IdentifierProtocol = ModelIdentifier<Self, ModelIdentifierFormat.Custom>
}

extension Leaderboard.IdentifierProtocol {
  public static func identifier(owner: String,
      month: String) -> Self {
    .make(fields:[(name: "owner", value: owner), (name: "month", value: month)])
  }
}
extension ModelPath where ModelType == Leaderboard {
  public var highestStreakCountAndTotalCoinsCount: FieldPath<String>   {
      string("highestStreakCountAndTotalCoinsCount") 
    }
  public var totalStreaksCount: FieldPath<Int>   {
      int("totalStreaksCount") 
    }
  public var highestStreakCount: FieldPath<Int>   {
      int("highestStreakCount") 
    }
  public var totalCoinsCount: FieldPath<Int>   {
      int("totalCoinsCount") 
    }
  public var totalReferralsCount: FieldPath<Int>   {
      int("totalReferralsCount") 
    }
  public var totalLeadsCount: FieldPath<Int>   {
      int("totalLeadsCount") 
    }
  public var month: FieldPath<String>   {
      string("month") 
    }
  public var ranking: FieldPath<Int>   {
      int("ranking") 
    }
  public var owner: FieldPath<String>   {
      string("owner") 
    }
  public var profile: ModelPath<UserProfile>   {
      UserProfile.Path(name: "profile", parent: self) 
    }
  public var dashboardStreaks: ModelPath<LeaderboardDashboardStreak>   {
      LeaderboardDashboardStreak.Path(name: "dashboardStreaks", isCollection: true, parent: self) 
    }
  public var createdAt: FieldPath<Temporal.DateTime>   {
      datetime("createdAt") 
    }
  public var updatedAt: FieldPath<Temporal.DateTime>   {
      datetime("updatedAt") 
    }
}