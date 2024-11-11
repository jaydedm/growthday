import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    static func listDashboardStreaks() -> GraphQLRequest<List<DashboardStreak>> {
        let document = """
            query ListdashboardStreaks {
              listDashboardStreaks {
                items {
                  count
                  id
                  createdAt
                  updatedAt
                  startDate
                  owner
                  lastActiveDate
                  leaderboards {
                    items {
                      createdAt
                      dashboardStreakId
                      id
                      month
                      owner
                      leaderboard {
                        highestStreakCount
                        highestStreakCountAndTotalCoinsCount
                        month
                        owner
                        ranking
                        totalCoinsCount
                        totalLeadsCount
                        totalReferralsCount
                        totalStreaksCount
                        updatedAt
                        userProfileId
                      }
                    }
                  }
                }
              }
            }
        """
        
        return GraphQLRequest<List<DashboardStreak>>(
            document: document,
            responseType: List<DashboardStreak>.self,
            decodePath: "listDashboardStreaks",
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
}


