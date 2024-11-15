import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    
    static func listCommentByThreadIdAndParentId(
        parentId: String,
        threadId: String,
        sortDirection: String = "DESC",
        limit: Int? = 10,
        nextToken: String? = nil
    ) -> GraphQLRequest<ListCommentResponse> {
        let operationName = "listCommentByThreadIdAndParentIdAndCreatedAt"
        let document = """
        query ListCommentsByType($parentId: ID!, $threadId: String!, $sortDirection: ModelSortDirection, $limit: Int, $nextToken: String) {
            \(operationName)(
                threadId: $threadId
                parentIdCreatedAt: {beginsWith: {parentId: $parentId, createdAt: ""}}
                sortDirection: $sortDirection
                limit: $limit
                nextToken: $nextToken
            ) {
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
                      badges {
                        chpc
                        growthday
                        ultra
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
                nextToken
            }
        }
        """

        var variables: [String: Any] = ["threadId" : threadId, "parentId": parentId, "sortDirection": sortDirection]

        if let limit = limit {
            variables["limit"] = limit
        }
        if let nextToken = nextToken {
            variables["nextToken"] = nextToken
        }

        return GraphQLRequest<ListCommentResponse>(
            document: document,
            variables: variables,
            responseType: ListCommentResponse.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
   
    static func createComment(content: String, parentId: String, threadId: String, imageInputs: [ImageInput], parentType: CommentParentType = .entity, commentType: CommentType = .comment) async -> GraphQLRequest<CommentItem> {
        let user = await AuthSessionModel.getCurrentUser()
        let operationName = "createComment"
        let document = """
            mutation CreateComment($content: String! ,$threadId: String!, $parentId: ID!, $owner: String, $images: [CdnImageInput], $parentType: CommentParentType, $type: CommentType) {
              \(operationName)(input: {content: $content, parentId: $parentId, type: COMMENT, owner: $owner, threadId: $threadId, visibility: VISIBLE, pinnedState: UNPINNED, images: $images, parentType: $parentType, type: $type}) {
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
                  badges {
                    chpc
                    growthday
                    ultra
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
        
        let imageInputDictionaries = imageInputs.map { imageInput in
            [
                "cdnId": imageInput.cdnId  as Any,
                "url": imageInput.URL  as Any,
                "width": imageInput.width as Any,
                "height": imageInput.height  as Any
            ] as [String: Any]
        }
        
        return GraphQLRequest<CommentItem>(
            document: document,
            variables: ["content": content, "parentId": parentId, "threadId": threadId, "owner": user?.userId as Any, "images": imageInputDictionaries as Any, "parentType": parentType.rawValue as Any, "type": commentType.rawValue as Any],
            responseType: CommentItem.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func updateComment(
        id: String,
        content: String,
        imageInputs: [CdnImage?]?
    ) -> GraphQLRequest<CommentItem> {
        let operationName = "updateComment"
        let document = """
        mutation UpdateComment($input: UpdateCommentInput!) {
            \(operationName)(input: $input) {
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
                  badges {
                    chpc
                    growthday
                    ultra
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
        
        var input: [String: Any] = [
            "id": id,
            "content": content
        ]
        
        if let imageInputs = imageInputs {
            let imageInputDictionaries = imageInputs.compactMap { imageInput -> [String: Any]? in
                guard let imageInput = imageInput else { return nil }
                return [
                    "cdnId": imageInput.cdnId as Any,
                    "url": imageInput.url as Any,
                    "width": imageInput.width as Any,
                    "height": imageInput.height as Any
                ]
            }
            
            if !imageInputDictionaries.isEmpty {
                input["images"] = imageInputDictionaries
            }
        }else{
            input["images"] = []
        }
        
        return GraphQLRequest<CommentItem>(
            document: document,
            variables: ["input": input],
            responseType: CommentItem.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func deleteComment(
        id: String
    ) -> GraphQLRequest<DeleteCommentResponse> {
        let operationName = "deleteComment"
        let document = """
        mutation DeleteComment($input: DeleteCommentInput!) {
            \(operationName)(input: $input) {
                id
            }
        }
        """
        let input: [String: Any] = [
            "id": id
        ]

        return GraphQLRequest<DeleteCommentResponse>(
            document: document,
            variables: ["input": input],
            responseType: DeleteCommentResponse.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func onCreateSubscription(parentId: String) -> GraphQLRequest<CommentItem> {
        let operationName = "onCreateComment"
        let document = """
            subscription OnCreateComment($parentId: ID) {
              \(operationName)(filter: {parentId: {beginsWith: $parentId}}) {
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
                  badges {
                    chpc
                    growthday
                    ultra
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
            variables: ["parentId": parentId],
            responseType: CommentItem.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func onCommentUpdateSubscription(parentId: String) -> GraphQLRequest<CommentItem> {
        let operationName = "onUpdateComment"
        let document = """
            subscription OnUpdateComment($parentId: ID) {
              \(operationName)(filter: {parentId: {beginsWith: $parentId}}) {
                id
                content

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
            variables: ["parentId": parentId],
            responseType: CommentItem.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
      
    
    static func onCommentDeleteSubscription(parentId: String) -> GraphQLRequest<CommentItem> {
        let operationName = "onDeleteComment"
        let document = """
            subscription OnDeleteComment($parentId: ID) {
                \(operationName)(filter: {parentId: {beginsWith: $parentId}}) {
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
                          badges {
                            chpc
                            growthday
                            ultra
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
            variables: ["parentId": parentId],
            responseType: CommentItem.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func onCommentUpdateSubscriptionById(id: String) -> GraphQLRequest<CommentItem> {
      let operationName = "onUpdateComment"
      let document = """
          subscription OnUpdateComment($id: ID) {
            \(operationName)(filter: {id: {eq: $id}}) {
              id
              content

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
          variables: ["id": id],
          responseType: CommentItem.self,
          decodePath: operationName,
          authMode: AWSAuthorizationType.amazonCognitoUserPools
      )
  }
}


struct ListCommentResponse: Codable, Model {
    var items: List<CommentItem>
    var nextToken: String?
}
struct DeleteCommentResponse: Codable, Model {
    var id: String
}
