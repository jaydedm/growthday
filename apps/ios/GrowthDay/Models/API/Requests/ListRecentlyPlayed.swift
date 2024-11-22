import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    static func listRecentlyPlayed() async -> GraphQLRequest<Items<RecentlyPlayed>> {
        let user = await AuthSessionModel.getCurrentUser()
        let operationName = "listRecentlyPlayedByOwnerAndLastPlayedAt"

        var recentlyPlayedDocument: String {
          """
            query ListRecentlyPlayedByOwnerAndLastPlayedAt($owner: String!) {
              \(operationName)(owner: $owner, sortDirection: DESC, filter: {or: [{entityType: {eq: REPLAY}}, {entityType: {eq: COURSE}}]}) {
                items {
                  id
                  owner
                  entityId
                  entityType
                  lastPlayedAt
                  playbackPercentage
                  images {
                    imageType
                    url
                  }
                  children {
                    entityId
                    lastPlayedAt
                    playbackPercentage
                  }
                }
                nextToken
              }
            }
          """
        }
        
        return GraphQLRequest<Items<RecentlyPlayed>>(
            document: recentlyPlayedDocument,
            variables: ["owner": "\(user?.userId ?? "")" as Any],
            responseType: Items<RecentlyPlayed>.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
}
