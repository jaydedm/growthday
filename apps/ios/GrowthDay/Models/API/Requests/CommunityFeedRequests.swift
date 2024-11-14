import Foundation
import AWSPluginsCore
import Amplify

extension GraphQLRequest {
    
    static func listCommunityFeedType(
        feedType: GetCommunityFeedFeedType = .latest,
        limit: Int? = 10,
        nextToken: String?
    ) -> GraphQLRequest<CommunityFeedResponse> {
        let operationName = "getCommunityFeed"
        let document = """
        query GetCommunityFeedFeedType($feedType: GetCommunityFeedFeedType, $limit: Int, $nextToken: String = null, $since: AWSDateTime) {
          \(operationName)(
            feedType: $feedType
            since: $since
            limit: $limit
            nextToken: $nextToken
          ) {
            interactionId
            nextToken
            items {
              authorId
              displayName
              profileImage {
                url
                cdnId
                width
                height
              }
              entityInfo {
                entityId
                entityType
                images {
                  height
                  width
                  imageType
                  url
                }
                rootEntityId
                description
                liveState
                startTime
                duration
                title
              }
              commentId
              content
              isEdited
              parentId
              parentType
              pinnedState
              createdAt
              likesCount
              commentsCount
              images {
                url
                cdnId
                width
                height
              }
            }
          }
        }
        """
        
        let variables: [String: Any] = [
            "feedType": feedType.rawValue as Any,
            "limit": limit as Any,
            "nextToken": nextToken as Any
        ]
        
        return GraphQLRequest<CommunityFeedResponse>(
            document: document,
            variables: variables,
            responseType: CommunityFeedResponse.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
}
