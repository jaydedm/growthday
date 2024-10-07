import Foundation
import AWSPluginsCore
import Amplify

extension GraphQLRequest {
    static func listMeetups(nextToken: String?) -> GraphQLRequest<Items<Meetup>> {
        let document = """
            query ListMeetups($entityType: EntityType!, $nextToken: String = null) {
              listEntityByEntityTypeAndPublishAt(entityType: $entityType, sortDirection: DESC, limit: 20, nextToken: $nextToken) {
                nextToken
                items {
                    rootSlugId
                    entityType
                    slugId
                    title
                    duration
                    startTime
                    liveState
                    authorPublicProfileId
                    visibility
                    images {
                      url
                      imageType
                      height
                      width
                    }
                  
                }
              }
            }
        """
        
        return GraphQLRequest<Items<Meetup>>(
            document: document,
            variables: ["entityType": EntityType.meetup.rawValue, "nextToken": nextToken as Any],
            responseType: Items<Meetup>.self,
            decodePath: "listEntityByEntityTypeAndPublishAt"
        )
    }
    
    static func getMeetup(id: String) -> GraphQLRequest<Meetup> {
        let document = """
            query GetMeetup($slugId: ID!) {
              getEntity(slugId: $slugId) {
                rootSlugId
                entityType
                slugId
                title
                duration
                startTime
                description
                authorPublicProfileId
                visibility
                liveState
                images {
                  url
                  imageType
                }
                assets {
                  items {
                    id
                    assetType
                    locator
                  }
                }
              }
            }
        """

        return GraphQLRequest<Meetup>(
            document: document,
            variables: ["slugId": id],
            responseType: Meetup.self,
            decodePath: "getEntity"
        )
    }
    
    static func onMeetupUpdateSubscription(slugId: String) -> GraphQLRequest<MeetupLiveStateResponse> {
        let operationName = "onUpdateEntity"
        let document = """
            subscription OnUpdateEntitySubscription($slugId: ID!) {
                      \(operationName)(filter: {slugId: {eq: $slugId}}) {
                           slugId
                           liveState
                           
                      }
                    }
        """
        
        return GraphQLRequest<MeetupLiveStateResponse>(
            document: document,
            variables: ["slugId": slugId],
            responseType: MeetupLiveStateResponse.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    
    static func startMeetup(slugId: String) -> GraphQLRequest<StartMeetupResponse> {
        let operationName = "startMeetup"
        let document = """
        mutation startMeetup($slugId: String!) {
            \(operationName)(slugId: $slugId) {
                url
                token
            }
        }
        """
        return GraphQLRequest<StartMeetupResponse>(
            document: document,
            variables: ["slugId": slugId],
            responseType: StartMeetupResponse.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    
    static func joinMeetup(slugId: String) -> GraphQLRequest<JoinMeetupResponse> {
        let operationName = "joinMeetup"
        let document = """
        mutation joinMeetup($slugId: String!) {
            \(operationName)(slugId: $slugId) {
                url
                token
            }
        }
        """
        return GraphQLRequest<JoinMeetupResponse>(
            document: document,
            variables: ["slugId": slugId],
            responseType: JoinMeetupResponse.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func endMeetup(slugId: String) -> GraphQLRequest<EndMeetupResponse> {
        let operationName = "endMeetup"
        let document = """
        mutation endMeetup($slugId: String!) {
            \(operationName)(slugId: $slugId) {
                liveState
            }
        }
        """
        return GraphQLRequest<EndMeetupResponse>(
            document: document,
            variables: ["slugId": slugId],
            responseType: EndMeetupResponse.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
}


struct MeetupLiveStateResponse: Codable, Model {
    var slugId: String
    var liveState: EntityLiveState
}

