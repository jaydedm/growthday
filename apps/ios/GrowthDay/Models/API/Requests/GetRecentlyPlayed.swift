import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    static func getRecentlyPlayed(entityId: String) async -> GraphQLRequest<Items<RecentlyPlayed>> {
        let user = await AuthSessionModel.getCurrentUser()
        var recentlyPlayedDocument: String {
          """
            query MyQuery2($entityId: ID!) {
              listRecentlyPlayedByEntityId(entityId: $entityId) {
                items {
                  id
                  entityType
                  updatedAt
                  entityId
                  children {
                    entityId
                    lastPlayedAt
                    playbackPercentage
                  }
                  owner
                  playbackPercentage
                  lastPlayedAt
                  images {
                    imageType
                    url
                  }
                }
              }
            }
          """
        }
        
        return GraphQLRequest<Items<RecentlyPlayed>>(
            document: recentlyPlayedDocument,
            variables: ["entityId": entityId, "owner": "\(user?.userId ?? "")::\(user?.userId ?? "")" as Any],
            responseType: Items<RecentlyPlayed>.self,
            decodePath: "listRecentlyPlayedByEntityId",
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
}
