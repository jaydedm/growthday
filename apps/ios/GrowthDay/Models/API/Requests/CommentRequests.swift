import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    static func listCommentsForEntity(entityId: String) -> GraphQLRequest<List<Comment>> {
        let operationName = "listCommentByType"
        let document = """
            query ListCommentsByType($parentId: ID) {
              \(operationName)(type: COMMENT, parentIdCreatedAt: {beginsWith: {parentId: $parentId}}, sortDirection: ASC)
            {
              items {
                author {
                  profileImage {
                      s3Key
                      height
                      width
                    }
                  displayName
                  bio
                  owner
                  publicProfileId
                  createdAt
                  updatedAt
                }
                content
                id
                createdAt
                parentId
                parentType
                type
                updatedAt
                owner
                version
                visibility
                }
              }
            }
            """
        
        return GraphQLRequest<List<Comment>>(
            document: document,
            variables: ["parentId": entityId],
            responseType: List<Comment>.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func createComment(content: String, parentId: String) async -> GraphQLRequest<Comment> {
        let user = await AuthSessionModel.getCurrentUser()
        let operationName = "createComment"
        let document = """
            mutation CreateComment($content: String!, $parentId: ID!, $owner: String) {
              \(operationName)(input: {content: $content, parentId: $parentId, type: COMMENT, owner: $owner}) {
                author {
                  profileImage {
                      s3Key
                      height
                      width
                    }
                  displayName
                  bio
                  owner
                  publicProfileId
                  createdAt
                  updatedAt
                }
                id
                content
                createdAt
                owner
                parentId
                parentType
                type
                updatedAt
                version
                visibility
              }
            }
            """
        
        return GraphQLRequest<Comment>(
            document: document,
            variables: ["content": content, "parentId": parentId, "owner": user?.userId as Any],
            responseType: Comment.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func onCreateSubscription(parentId: String) -> GraphQLRequest<Comment> {
        let operationName = "onCreateComment"
        let document = """
            subscription MySubscription($parentId: ID!) {
              \(operationName)(filter: {parentId: {beginsWith: $parentId}}) {
                author {
                  profileImage {
                      s3Key
                      height
                      width
                    }
                  displayName
                  bio
                  owner
                  publicProfileId
                  createdAt
                  updatedAt
                }
                content
                id
                createdAt
                parentId
                parentType
                type
                updatedAt
                owner
                version
                visibility
                }
              }
        """
        
        return GraphQLRequest<Comment>(
            document: document,
            variables: ["parentId": parentId],
            responseType: Comment.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
}
