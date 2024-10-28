import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    static func listCommentsForEntity(entityId: String) -> GraphQLRequest<Items<CommentItem>> {
        let operationName = "listCommentByType"
        let document = """
            query ListCommentsByType($parentId: ID) {
              \(operationName)(type: COMMENT, parentIdCreatedAt: {beginsWith: {parentId: $parentId}}, sortDirection: ASC)
            {
              items {
                id
                content
                author {
                  publicProfileId
                  displayName
                  profileImage {
                    height
                    width
                    cdnId
                    url
                  }
                }
                images {
                  url
                  cdnId
                  width
                  height
                }
                owner
                createdAt
                updatedAt
                threadId
                parentId
                parentType
                type
                likesCount
                commentsCount
                version
                visibility
                pinnedState
                }
              }
            }
            """

        return GraphQLRequest<Items<CommentItem>>(
            document: document,
            variables: ["parentId": entityId],
            responseType: Items<CommentItem>.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }

    static func createComment(content: String, parentId: String, threadId: String) async -> GraphQLRequest<CommentItem> {
        let user = await AuthSessionModel.getCurrentUser()
        let operationName = "createComment"
        let document = """
            mutation CreateComment($content: String! ,$threadId: String!, $parentId: ID!, $owner: String) {
              \(operationName)(input: {content: $content, parentId: $parentId, type: COMMENT, owner: $owner, threadId: $threadId, visibility: VISIBLE, pinnedState: UNPINNED}) {
                id
                content
                author {
                  publicProfileId
                  displayName
                  profileImage {
                    height
                    width
                    cdnId
                    url
                  }
                }
                images {
                  url
                  cdnId
                  width
                  height
                }
                owner
                createdAt
                updatedAt
                threadId
                parentId
                parentType
                type
                likesCount
                commentsCount
                version
                visibility
                pinnedState
              }
            }
            """

        return GraphQLRequest<CommentItem>(
            document: document,
            variables: ["content": content, "parentId": parentId, "threadId": threadId, "owner": user?.userId as Any],
            responseType: CommentItem.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }

    static func onCreateSubscription(parentId: String) -> GraphQLRequest<CommentItem> {
        let operationName = "onCreateComment"
        let document = """
            subscription OnCreateComment($threadId: String!) {
              \(operationName)(filter: {threadId: {beginsWith: $threadId}}) {
                id
                content
                author {
                  publicProfileId
                  displayName
                  profileImage {
                    height
                    width
                    cdnId
                    url
                  }
                }
                images {
                  url
                  cdnId
                  width
                  height
                }
                owner
                createdAt
                updatedAt
                threadId
                parentId
                parentType
                type
                likesCount
                commentsCount
                version
                visibility
                pinnedState
                }
              }
        """

        return GraphQLRequest<CommentItem>(
            document: document,
            variables: ["threadId": parentId],
            responseType: CommentItem.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
}
