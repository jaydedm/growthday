import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    static func getRecentlyPlayed(entityId: String) async -> GraphQLRequest<Items<RecentlyPlayed>> {
        let user = await AuthSessionModel.getCurrentUser()
        let operationName = "listRecentlyPlayedByOwnerAndEntityId"
        var recentlyPlayedDocument: String {
          """
            query ListRecentlyPlayedByOwnerAndEntityId($entityId: ID!, $owner: String!) {
            \(operationName)(owner: $owner, entityId: {eq: $entityId}) {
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
            variables: ["entityId": entityId, "owner": "\(user?.userId ?? "")" as Any],
            responseType: Items<RecentlyPlayed>.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
}
