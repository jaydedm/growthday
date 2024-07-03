import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    static func listCommentsForEntity(entityId: String) -> GraphQLRequest<List<Comment>> {
        let operationName = "listCommentByType"
        let document = """
            query ListCommentsByType($parentId: ID) {
              \(operationName)(type: COMMENT, parentIdCreatedAt: {beginsWith: {parentId: $parentId}}, sortDirection: ASC) {
                items {
                  content
                  id
                  replies(sortDirection: ASC) {
                    items {
                      content
                      id
                      createdAt
                      parentId
                      parentType
                      type
                      updatedAt
                      version
                      visibility
                    }
                    nextToken
                  }
                  createdAt
                  author {
                    displayName
                    owner
                    profileImage {
                      url
                    }
                  }
                  parentId
                  parentType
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
    
    static func createComment(content: String, parentId: String) -> GraphQLRequest<Comment> {
        let operationName = "createComment"
        let document = """
            mutation CreateComment($content: String!, $parentId: ID!) {
              \(operationName)(input: {content: $content, parentId: $parentId, type: COMMENT}) {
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
            variables: ["content": content, "parentId": parentId],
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
                id
                owner
                content
                parentId
                author {
                  displayName
                  owner
                  profileImage {
                    url
                  }
                }
                owner
                parentType
                type
                createdAt
                updatedAt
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
