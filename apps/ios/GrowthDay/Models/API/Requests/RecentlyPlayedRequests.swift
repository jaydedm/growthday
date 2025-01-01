import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    static func createRecentlyPlayed(recentlyPlayed: RecentlyPlayed) async -> GraphQLRequest<RecentlyPlayed>? {
        let user = await AuthSessionModel.getCurrentUser()
        let operationName = "createRecentlyPlayed"
        let date = Temporal.DateTime.now()
        var variables = [
            "owner": "\(user?.userId ?? "")" as Any,
            "playbackPercentage": "\(recentlyPlayed.playbackPercentage)",
            "lastPlayedAt": "\(date.iso8601String)",
            "entityId": recentlyPlayed.entityId,
            "entityType": recentlyPlayed.entityType.rawValue
        ]
        
        var document: String {
          """
            mutation MyMutation($images: [EntityImageInput], $children: [RecentlyPlayedChildInput], $playbackPercentage: Float!, $lastPlayedAt: AWSDateTime!, $entityType: EntityType!, $entityId: ID!, $owner: String!) {
              createRecentlyPlayed(input: {entityId: $entityId, entityType: $entityType, lastPlayedAt: $lastPlayedAt, playbackPercentage: $playbackPercentage, owner: $owner, images: $images, children: $children}) {
                children {
                  entityId
                  lastPlayedAt
                  playbackPercentage
                  completeTime
                }
                createdAt
                entityId
                entityType
                id
                updatedAt
                playbackPercentage
                completeTime
                owner
                lastPlayedAt
                images {
                  width
                  url
                  imageType
                  height
                }
              }
            }
          """
        }
        
        var jsonChildren: Any? = nil
        var jsonImages: Any? = nil
        
        if let children = recentlyPlayed.children {
            do {
                let children = try JSONEncoder().encode(recentlyPlayed.children)
                jsonChildren = try JSONSerialization.jsonObject(with: children, options: [])
            } catch {
                print("Unexpected error in CreateRecentlyPlayed Mutation: \(error.localizedDescription)")
                return nil
            }
            
            variables["children"] = jsonChildren
        }
        
        if let images = recentlyPlayed.images {
            do {
                let images = try JSONEncoder().encode(recentlyPlayed.images)
                jsonImages = try JSONSerialization.jsonObject(with: images, options: [])
            } catch {
                print("Unexpected error in CreateRecentlyPlayed Mutation: \(error.localizedDescription)")
                return nil
            }
            
            variables["images"] = jsonImages
        }
        
        return GraphQLRequest<RecentlyPlayed>(
            document: document,
            variables: variables,
            responseType: RecentlyPlayed.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func getRecentlyPlayed(entityId: String) async -> GraphQLRequest<Items<RecentlyPlayed>> {
        let user = await AuthSessionModel.getCurrentUser()
        let operationName = "listRecentlyPlayedByOwnerAndEntityId"
        var recentlyPlayedDocument: String {
          """
            query ListRecentlyPlayedByOwnerAndEntityId($entityId: ID!, $owner: String!) {
            \(operationName)(owner: $owner, entityId: {eq: $entityId}) {
                items {
                  id
                  entityType
                  updatedAt
                  entityId
                  children {
                    entityId
                    lastPlayedAt
                    playbackPercentage
                    completeTime
                  }
                  owner
                  playbackPercentage
                  completeTime
                  lastPlayedAt
                  images {
                    imageType
                    url
                  }
                }
              }
            }
          """
        }
        
        return GraphQLRequest<Items<RecentlyPlayed>>(
            document: recentlyPlayedDocument,
            variables: ["entityId": entityId, "owner": "\(user?.userId ?? "")" as Any],
            responseType: Items<RecentlyPlayed>.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func listRecentlyPlayed() async -> GraphQLRequest<Items<RecentlyPlayed>> {
        let user = await AuthSessionModel.getCurrentUser()
        let operationName = "listRecentlyPlayedByOwnerAndLastPlayedAt"

        var recentlyPlayedDocument: String {
          """
            query ListRecentlyPlayedByOwnerAndLastPlayedAt($owner: String!) {
              \(operationName)(owner: $owner, sortDirection: DESC, filter: {or: [{entityType: {eq: REPLAY}}, {entityType: {eq: COURSE}}, {entityType: {eq: GROWTH_REC}}]}) {
                items {
                  id
                  owner
                  entityId
                  entityType
                  lastPlayedAt
                  playbackPercentage
                  completeTime
                  images {
                    imageType
                    url
                  }
                  children {
                    entityId
                    lastPlayedAt
                    playbackPercentage
                    completeTime
                  }
                }
                nextToken
              }
            }
          """
        }
        
        return GraphQLRequest<Items<RecentlyPlayed>>(
            document: recentlyPlayedDocument,
            variables: ["owner": "\(user?.userId ?? "")" as Any],
            responseType: Items<RecentlyPlayed>.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func updateRecentlyPlayed(_ recentlyPlayed: RecentlyPlayed) async -> GraphQLRequest<RecentlyPlayed> {
        let user = await AuthSessionModel.getCurrentUser()
        let operationName = "updateRecentlyPlayed"

        var recentlyPlayedDocument: String {
          """
            mutation UpdateRecentlyPlayed($input: UpdateRecentlyPlayedInput!) {
              \(operationName)(input: $input) {
                id
                entityType
                entityId
                playbackPercentage
                completeTime
                owner
                children {
                  entityId
                  lastPlayedAt
                  playbackPercentage
                  completeTime
                }
                lastPlayedAt
                images {
                  imageType
                  url
                  height
                  width
                }
              }
            }
          """
        }
        
        var jsonObject: Any? = nil
        
        do {
            let data = try JSONEncoder().encode(UpdateRecentlyPlayedInput(from: recentlyPlayed))
            jsonObject = try JSONSerialization.jsonObject(with: data, options: [])
        } catch {}
        
        return GraphQLRequest<RecentlyPlayed>(
            document: recentlyPlayedDocument,
            variables: ["input": jsonObject as Any],
            responseType: RecentlyPlayed.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
}

struct UpdateRecentlyPlayedInput: Encodable {
    let id: String
    let entityType: EntityType?
    let entityId: String?
    let playbackPercentage: Double?
    let lastPlayedAt: Temporal.DateTime
    var images: [EntityImage?]?
    var children: [RecentlyPlayedChild?]?
    var completeTime: Temporal.DateTime?

    
    init(from recentlyPlayed: RecentlyPlayed) {
        self.id = recentlyPlayed.id
        self.entityType = recentlyPlayed.entityType
        self.entityId = recentlyPlayed.entityId
        self.playbackPercentage = recentlyPlayed.playbackPercentage
        self.lastPlayedAt = Temporal.DateTime.now()
        self.images = recentlyPlayed.images
        self.children = recentlyPlayed.children
        self.completeTime = recentlyPlayed.completeTime
    }
}
