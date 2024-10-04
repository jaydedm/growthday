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
    
    static func onMeetupUpdateSubscription(parentId: String) -> GraphQLRequest<Entity> {
        let operationName = "onUpdateEntity"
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
        
        return GraphQLRequest<Entity>(
            document: document,
            variables: ["parentId": parentId],
            responseType: Entity.self,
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
