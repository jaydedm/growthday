import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    static func listRecentlyPlayed() async -> GraphQLRequest<Items<RecentlyPlayed>> {
        let user = await AuthSessionModel.getCurrentUser()
        var recentlyPlayedDocument: String {
          """
            query MyQuery($owner: String!) {
              listRecentlyPlayedByOwnerAndLastPlayedAt(owner: $owner, sortDirection: DESC) {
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
              }
            }
          """
        }
        
        return GraphQLRequest<Items<RecentlyPlayed>>(
            document: recentlyPlayedDocument,
            variables: ["owner": "\(user?.userId ?? "")::\(user?.userId ?? "")" as Any],
            responseType: Items<RecentlyPlayed>.self,
            decodePath: "listRecentlyPlayedByOwnerAndLastPlayedAt",
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
}
