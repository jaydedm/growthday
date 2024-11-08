import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    static func listCommentLikeByCommentIdAndUserProfileId(
        commentId: String,
        userProfileId: String
    ) -> GraphQLRequest<Items<CommentLike>> {
        let operationName = "listCommentLikeByCommentIdAndUserProfileId"
        let document = """
                query ListCommentLikeByCommentIdAndUserProfileId {
                  \(operationName)(commentId: "\(commentId)", userProfileId: {eq: "\(userProfileId)"}) {
                        items {
                            userProfileId
                            threadId
                            commentId
                            id
                        }
                  }
                }
            """
        return GraphQLRequest<Items<CommentLike>>(
            document: document,
            responseType: Items<CommentLike>.self,
            decodePath: "listCommentLikeByCommentIdAndUserProfileId",
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func createCommentLike(userProfileId: String, commentId: String, threadId: String) async -> GraphQLRequest<CommentLike> {
        let user = await AuthSessionModel.getCurrentUser()
        let operationName = "createCommentLike"
        let document = """
            mutation ($input: CreateCommentLikeInput!) { 
                   \(operationName)(input: $input) { 
                  id 
                  commentId 
                  threadId 
                  userProfileId 
                  createdAt 
                  updatedAt 
                  owner 
                } 
            }
            """
        
        var input: [String: Any] = [
            "userProfileId": userProfileId, "commentId": commentId, "threadId": threadId
        ]
        
        return GraphQLRequest<CommentLike>(
            document: document,
            variables: ["input": input],
            responseType: CommentLike.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    static func deleteCommentLike(id: String) async -> GraphQLRequest<CommentLike> {
        let operationName = "deleteCommentLike"
        let document = """
            mutation DeleteCommentLike($input: DeleteCommentLikeInput!) { 
                \(operationName)(input: $input) { 
                    id 
                    commentId 
                    threadId 
                    userProfileId 
                    createdAt 
                    updatedAt 
                    owner 
                } 
            }
        """
        
        let input: [String: Any] = [
            "id": id
        ]
        
        return GraphQLRequest<CommentLike>(
            document: document,
            variables: ["input": input],
            responseType: CommentLike.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
}
