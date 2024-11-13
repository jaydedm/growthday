import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    static func listLeaderboardStreaks(for month: String, nextToken: String? = nil) -> GraphQLRequest<Items<SyncLeaderboard>> {
        let document = """
            query ListLeaderboardStreaks($month: String!, $nextToken: String = null) {
              listLeaderboardByMonthAndHighestStreakCountAndTotalCoinsCount(month: $month, sortDirection: DESC, nextToken: $nextToken, filter: {highestStreakCount: {gt: 0}}) {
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
    
    static func listOwnerLeaderboard(for month: String) async -> GraphQLRequest<Items<SyncLeaderboard>> {
        let owner = await AuthSessionModel.getCurrentUser()?.userId
        let document = """
            query listOwnerLeaderboard($month: String!, $owner: String) {
              listLeaderboardByMonthAndHighestStreakCountAndTotalCoinsCount(month: $month, filter: {owner: {eq: $owner}}) {
                items {
                  owner
                  userProfileId
                  updatedAt
                  totalStreaksCount
                  totalLeadsCount
                  totalReferralsCount
                  totalCoinsCount
                  ranking
                  month
                  highestStreakCountAndTotalCoinsCount
                  highestStreakCount
                  profile {
                    owner
                    displayName
                    publicProfileId
                  }
                }
              }
            }
        """
        
        return GraphQLRequest<Items<SyncLeaderboard>>(
            document: document,
            variables: ["month": month, "owner": owner as Any],
            responseType: Items<SyncLeaderboard>.self,
            decodePath: "listLeaderboardByMonthAndHighestStreakCountAndTotalCoinsCount",
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func listLeaderboardCoins(for month: String, nextToken: String? = nil) -> GraphQLRequest<Items<SyncLeaderboard>> {
        let document = """
            query ListLeaderboardCoins($month: String!, $nextToken: String = null) {
              listLeaderboardByMonthAndTotalCoinsCount(month: $month, sortDirection: DESC, nextToken: $nextToken, totalCoinsCount: {gt: 0}) {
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
              listLeaderboardByMonthAndTotalReferralsCount(month: $month, sortDirection: DESC, nextToken: $nextToken, totalReferralsCount: {gt: 0}) {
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
    
    static func getReferralInfo() async -> GraphQLRequest<ReferralInfoResponse> {
        let document = """
            query GetReferralInfo {
              referralProfile: getReferralProfile {
                paypalEmail
                referralCode
              }
              referralEarningsSummary: getReferralEarningsSummary {
                currentMonthEarnings
                totalCustomerCount
                nextPayDay
                totalEarningsPaid
                totalLeadsCount
                totalVisitorCount
                transactions {
                  customerCount
                  earnings
                  leadsCount
                  transactionMonth
                  visitorCount
                }
              }
            }
        """
        
        return GraphQLRequest<ReferralInfoResponse>(
            document: document,
            responseType: ReferralInfoResponse.self,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
}

struct ReferralInfoResponse: Codable {
    var referralProfile: ReferralProfile
    var referralEarningsSummary: ReferralEarningsSummary
}
