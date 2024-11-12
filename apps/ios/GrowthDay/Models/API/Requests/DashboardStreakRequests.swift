import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    static func listDashboardStreaks() async -> GraphQLRequest<List<DashboardStreak>> {
        let owner = await AuthSessionModel.getCurrentUser()?.userId
        let document = """
            query ListDashboardstreaks($owner: String!) {
              listDashboardStreakByOwnerAndLastActiveDate(owner: $owner, sortDirection: DESC) {
                nextToken
                items {
                  count
                  id
                  lastActiveDate
                  owner
                  startDate
                }
              }
            }
        """
        
        return GraphQLRequest<List<DashboardStreak>>(
            document: document,
            variables: ["owner": owner!],
            responseType: List<DashboardStreak>.self,
            decodePath: "listDashboardStreakByOwnerAndLastActiveDate",
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func listDashboardStreaks(lastActiveDate: String) async -> GraphQLRequest<List<DashboardStreak>> {
        let owner = await AuthSessionModel.getCurrentUser()?.userId
        let document = """
            query ListDashboardstreaks($lastActiveDate: String!, $owner: String!) {
              listDashboardStreakByOwnerAndLastActiveDate(lastActiveDate: {ge: $lastActiveDate}, owner: $owner. sortDirection: DESC) {
                nextToken
                items {
                  count
                  id
                  lastActiveDate
                  owner
                  startDate
                }
              }
            }
        """
        
        return GraphQLRequest<List<DashboardStreak>>(
            document: document,
            variables: ["lastActiveDate": lastActiveDate, "owner": owner!],
            responseType: List<DashboardStreak>.self,
            decodePath: "listDashboardStreaks",
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
}


