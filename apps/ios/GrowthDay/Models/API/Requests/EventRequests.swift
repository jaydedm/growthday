import Foundation
import AWSPluginsCore
import Amplify

extension GraphQLRequest {
    static func getEvent(id: String) -> GraphQLRequest<EventEntity> {
        let document = """
            query GetEvent($id: ID!) {
              getEntity(id: $id) {
                entityType
                description
                order
                rootEntityId
                id
                title
                visibility
                assets {
                  items {
                    id
                    assetType
                    locator
                  }
                }
                images {
                  url
                  imageType
                }
                startTime
                validUntil
                liveState
                duration
                redirectId
              }
            }
        """

        return GraphQLRequest<EventEntity>(
            document: document,
            variables: ["id": id],
            responseType: EventEntity.self,
            decodePath: "getEntity"
        )
    }

    static func onEventEntityUpdateSubscription(id: String) -> GraphQLRequest<EventEntityLiveStateResponse> {
        let operationName = "onUpdateEntity"
        let document = """
                subscription OnUpdateEntitySubscription($id: ID!) {
                          \(operationName)(filter: {id: {eq: $id}}) {
                               id
                               liveState

                          }
                        }
            """

        return GraphQLRequest<EventEntityLiveStateResponse>(
            document: document,
            variables: ["id": id],
            responseType: EventEntityLiveStateResponse.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func getEventLiveState(id: String) -> GraphQLRequest<EventEntityLiveStateResponse> {
        let document = """
            query getEventLiveState($id: ID!) {
              getEntity(id: $id) {                
                id
                liveState
              }
            }
        """

        return GraphQLRequest<EventEntityLiveStateResponse>(
            document: document,
            variables: ["id": id],
            responseType: EventEntityLiveStateResponse.self,
            decodePath: "getEntity",
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
}


struct EventEntityLiveStateResponse: Codable, Model {
    var id: String
    var liveState: EntityLiveState
}
