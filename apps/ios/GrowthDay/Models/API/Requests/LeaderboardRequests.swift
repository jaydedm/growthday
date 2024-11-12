import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    static func listLeaderboardStreaks(for month: String, nextToken: String? = nil) -> GraphQLRequest<Items<SyncLeaderboard>> {
        let document = """
            query ListLeaderboardStreaks($month: String!, $nextToken: String = null) {
              listLeaderboardByMonthAndHighestStreakCountAndTotalCoinsCount(month: $month, sortDirection: DESC, nextToken: $nextToken) {
                nextToken
                items {
                  owner
                  userProfileId
                  totalStreaksCount
                  totalReferralsCount
                  totalLeadsCount
                  totalCoinsCount
                  ranking
                  profile {
                    owner
                    displayName
                    publicProfileId
                  }
                  month
                  highestStreakCountAndTotalCoinsCount
                  highestStreakCount
                }
              }
            }
        """
        
        return GraphQLRequest<Items<SyncLeaderboard>>(
            document: document,
            variables: ["month": month, "nextToken": nextToken as Any],
            responseType: Items<SyncLeaderboard>.self,
            decodePath: "listLeaderboardByMonthAndHighestStreakCountAndTotalCoinsCount",
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func listLeaderboardCoins(for month: String, nextToken: String? = nil) -> GraphQLRequest<Items<SyncLeaderboard>> {
        let document = """
            query ListLeaderboardCoins($month: String!, $nextToken: String = null) {
              listLeaderboardByMonthAndTotalCoinsCount(month: $month, sortDirection: DESC, nextToken: $nextToken) {
                nextToken
                items {
                  owner
                  createdAt
                  highestStreakCount
                  highestStreakCountAndTotalCoinsCount
                  month
                  profile {
                    owner
                    displayName
                    publicProfileId
                  }
                  ranking
                  totalLeadsCount
                  totalCoinsCount
                  totalReferralsCount
                  totalStreaksCount
                  updatedAt
                  userProfileId
                }
              }
            }
        """
        
        return GraphQLRequest<Items<SyncLeaderboard>>(
            document: document,
            variables: ["month": month, "nextToken": nextToken as Any],
            responseType: Items<SyncLeaderboard>.self,
            decodePath: "listLeaderboardByMonthAndTotalCoinsCount",
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func listLeaderboardReferrals(for month: String, nextToken: String? = nil) -> GraphQLRequest<Items<SyncLeaderboard>> {
        let document = """
            query ListLeaderboardReferrals($month: String!, $nextToken: String = null) {
              listLeaderboardByMonthAndTotalReferralsCount(month: $month, sortDirection: DESC, nextToken: $nextToken) {
                nextToken
                items {
                  owner
                  userProfileId
                  totalStreaksCount
                  totalReferralsCount
                  totalLeadsCount
                  totalCoinsCount
                  ranking
                  profile {
                    owner
                    displayName
                    publicProfileId
                  }
                  month
                  highestStreakCountAndTotalCoinsCount
                  highestStreakCount
                }
              }
            }
        """
        
        return GraphQLRequest<Items<SyncLeaderboard>>(
            document: document,
            variables: ["month": month, "nextToken": nextToken as Any],
            responseType: Items<SyncLeaderboard>.self,
            decodePath: "listLeaderboardByMonthAndTotalReferralsCount",
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
}
