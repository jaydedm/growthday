import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    static func listChatRoomsByEntity(entityId: String) -> GraphQLRequest<Items<ChatRoom>> {
        let operationName = "listChatRoomsByEntity"
        var document: String {
            """
            query ListChatRoomsByEntity($entityId: ID!) {
                \(operationName)(entityId: $entityId, sortDirection: DESC) {
                    items {
                        bannedUsers
                        createdAt
                        entityId
                        id
                        moderators
                        updatedAt
                    }
                }
            }
            """
        }
        return GraphQLRequest<Items<ChatRoom>>(
            document: document,
            variables: [
                "entityId": entityId,
            ],
            responseType: Items<ChatRoom>.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }

    static func updateChatRoomBannedUsers(
        id: String,
        bannedUsers: [String?]
    ) -> GraphQLRequest<ChatRoom> {
        let operationName = "updateChatRoom"
        let document = """
        mutation UpdateChatRoom($input: UpdateChatRoomInput!) {
            \(operationName)(input: $input) {
                bannedUsers
                createdAt
                entityId
                id
                moderators
                updatedAt
            }
        }
        """
        let input: [String: Any] = [
            "id": id,
            "bannedUsers": bannedUsers
        ]

        return GraphQLRequest<ChatRoom>(
            document: document,
            variables: ["input": input],
            responseType: ChatRoom.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }

    static func listChatMessageByRoomIdAndCreatedAt(
        roomId: String,
        sortDirection: String? = "DESC",
        limit: Int? = 10,
        nextToken: String? = nil
    ) -> GraphQLRequest<ListChatMessageResponse> {
        let operationName = "listMessageByRoomIdAndCreatedAt"
        let document = """
        query ListMessageByRoomIdAndCreatedAt($roomId: ID!, $sortDirection: ModelSortDirection, $limit: Int, $nextToken: String) {
            \(operationName)(
                roomId: $roomId
                sortDirection: $sortDirection
                limit: $limit
                nextToken: $nextToken
            ) {
                items {
                    type
                    content
                    createdAt
                    id
                    pinnedState
                    owner
                    roomId
                    updatedAt
                    mediaPosition
                    owner
                    author {
                        displayName
                        publicProfileId
                        profileImage {
                            height
                            cdnId
                            url
                            width
                        }
                          badges {
                            chpc
                            growthday
                            ultra
                          }
                    }
                }
                nextToken
            }
        }
        """

        return GraphQLRequest<ListChatMessageResponse>(
            document: document,
            variables: [
                "roomId": roomId,
                "sortDirection": sortDirection as Any,
                "limit": limit as Any,
                "nextToken": nextToken as Any
            ],
            responseType: ListChatMessageResponse.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func listChatMessageByRoomIdAndPinnedState(
        roomId: String,
        pinnedState: MessagePinnedState,
        sortDirection: String? = "DESC",
        limit: Int? = 10,
        nextToken: String? = nil
    ) -> GraphQLRequest<ListChatMessageResponse> {
        let operationName = "listMessageByRoomIdAndPinnedState"
        let document = """
        query ListMessageByRoomIdAndPinnedState($roomId: ID!, $sortDirection: ModelSortDirection, $limit: Int, $nextToken: String, $pinnedState: String) {
            \(operationName)(
                roomId: $roomId
                sortDirection: $sortDirection
                limit: $limit
                nextToken: $nextToken
                pinnedState: {eq: $pinnedState}
            ) {
                items {
                    type
                    content
                    createdAt
                    id
                    pinnedState
                    owner
                    roomId
                    updatedAt
                    mediaPosition
                    owner
                    author {
                        displayName
                        publicProfileId
                        profileImage {
                            height
                            cdnId
                            url
                            width
                        }
                          badges {
                            chpc
                            growthday
                            ultra
                          }
                    }
                }
                nextToken
            }
        }
        """

        return GraphQLRequest<ListChatMessageResponse>(
            document: document,
            variables: [
                "roomId": roomId,
                "pinnedState": pinnedState.rawValue,
                "sortDirection": sortDirection as Any,
                "limit": limit as Any,
                "nextToken": nextToken as Any
            ],
            responseType: ListChatMessageResponse.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }

    static func onChatMessageCreateSubscription(roomId: String) -> GraphQLRequest<ChatMessage> {
        let operationName = "onCreateMessage"
        let document = """
        subscription OnCreateMessageSubscription($roomId: ID!) {
            \(operationName)(filter: {roomId: {eq: $roomId}}) {
                type
                content
                createdAt
                id
                pinnedState
                owner
                roomId
                updatedAt
                mediaPosition
                owner
                author {
                    displayName
                    publicProfileId
                    profileImage {
                        height
                        cdnId
                        url
                        width
                    }
                      badges {
                        chpc
                        growthday
                        ultra
                      }
                }
            }
        }
        """

        return GraphQLRequest<ChatMessage>(
            document: document,
            variables: ["roomId": roomId],
            responseType: ChatMessage.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }

    static func onChatMessageUpdateSubscription(roomId: String) -> GraphQLRequest<ChatMessage> {
        let operationName = "onUpdateMessage"
        let document = """
        subscription OnUpdateMessageSubscription($roomId: ID!) {
            \(operationName)(filter: {roomId: {eq: $roomId}}) {
                type
                content
                createdAt
                id
                pinnedState
                owner
                roomId
                updatedAt
                mediaPosition
                owner
                author {
                    displayName
                    publicProfileId
                    profileImage {
                        height
                        cdnId
                        url
                        width
                    }
                      badges {
                        chpc
                        growthday
                        ultra
                      }
                }
            }
        }
        """

        return GraphQLRequest<ChatMessage>(
            document: document,
            variables: ["roomId": roomId],
            responseType: ChatMessage.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }

    static func onChatRoomUpdateSubscription(roomId: String) -> GraphQLRequest<ChatRoom> {
        let operationName = "onUpdateChatRoom"
        let document = """
        subscription OnUpdateChatRoom($id: ID!) {
            \(operationName)(filter: {id: {eq: $id}}) {
                bannedUsers
                createdAt
                entityId
                id
                moderators
                updatedAt
            }
        }
        """

        return GraphQLRequest<ChatRoom>(
            document: document,
            variables: ["id": roomId],
            responseType: ChatRoom.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }

    static func createChatMessage(
        content: String,
        roomId: String,
        type: String = "TEXT",
        mediaPosition: Double = 0
    ) async -> GraphQLRequest<ChatMessage> {
        let operationName = "addMessage"
        let document = """
        mutation AddMessage($content: String!, $roomId: ID!, $type: String!, $mediaPosition: Int!) {
            \(operationName)(content: $content, roomId: $roomId, type: $type, mediaPosition: $mediaPosition) {
                type
                content
                createdAt
                id
                pinnedState
                owner
                roomId
                updatedAt
                mediaPosition
                owner
                author {
                    displayName
                    publicProfileId
                    profileImage {
                        height
                        cdnId
                        url
                        width
                    }
                  badges {
                    chpc
                    growthday
                    ultra
                  }
                }
            }
        }
        """

        return GraphQLRequest<ChatMessage>(
            document: document,
            variables: [
                "content": content,
                "roomId": roomId,
                "mediaPosition": Int(mediaPosition),
                "type": type
            ],
            responseType: ChatMessage.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }

    static func updateChatMessage(
        id: String,
        content: String,
        pinnedState: MessagePinnedState?
    ) -> GraphQLRequest<ChatMessage> {
        let operationName = "updateMessage"
        let document = """
        mutation UpdateMessage($input: UpdateMessageInput!) {
            \(operationName)(input: $input) {
                type
                content
                createdAt
                id
                pinnedState
                owner
                roomId
                updatedAt
                mediaPosition
                owner
                author {
                    displayName
                    publicProfileId
                    profileImage {
                        height
                        cdnId
                        url
                        width
                    }
                      badges {
                        chpc
                        growthday
                        ultra
                      }
                }
            }
        }
        """
        var input: [String: Any] = [
            "id": id,
            "content": content
            
        ]
        
        if let pinnedState {
            input["pinnedState"] = pinnedState.rawValue
        }

        return GraphQLRequest<ChatMessage>(
            document: document,
            variables: ["input": input],
            responseType: ChatMessage.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }

    static func deleteChatMessage(
        id: String
    ) -> GraphQLRequest<DeleteChatMessageResponse> {
        let operationName = "deleteMessage"
        let document = """
        mutation DeleteMessage($input: DeleteMessageInput!) {
            \(operationName)(input: $input) {
                id
            }
        }
        """
        let input: [String: Any] = [
            "id": id
        ]

        return GraphQLRequest<DeleteChatMessageResponse>(
            document: document,
            variables: ["input": input],
            responseType: DeleteChatMessageResponse.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func onChatMessageDeleteSubscription(roomId: String) -> GraphQLRequest<ChatMessage> {
            let operationName = "onDeleteMessage"
            let document = """
            subscription OnDeleteMessageSubscription($roomId: ID!) {
                \(operationName)(filter: {roomId: {eq: $roomId}}) {
                    type
                    content
                    createdAt
                    id
                    pinnedState
                    owner
                    roomId
                    updatedAt
                    mediaPosition
                    owner
                    author {
                        displayName
                        publicProfileId
                        profileImage {
                            height
                            cdnId
                            url
                            width
                        }
                          badges {
                            chpc
                            growthday
                            ultra
                          }
                    }
                }
            }
            """

            return GraphQLRequest<ChatMessage>(
                document: document,
                variables: ["roomId": roomId],
                responseType: ChatMessage.self,
                decodePath: operationName,
                authMode: AWSAuthorizationType.amazonCognitoUserPools
            )
        }

}

struct ListChatMessageResponse: Codable, Model {
    var items: List<ChatMessage>
    var nextToken: String?
}
struct DeleteChatMessageResponse: Codable, Model {
    var id: String
}
