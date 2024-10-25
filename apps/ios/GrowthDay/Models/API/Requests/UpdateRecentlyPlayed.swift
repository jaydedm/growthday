import Foundation
import Amplify
import AWSPluginsCore

struct UpdateRecentlyPlayedInput: Encodable {
    let id: String
    let entityType: EntityType?
    let entityId: String?
    let playbackPercentage: Double?
    let lastPlayedAt: Temporal.DateTime
    var images: [EntityImage?]?
    var children: [RecentlyPlayedChild?]?
    
    init(from recentlyPlayed: RecentlyPlayed) {
        self.id = recentlyPlayed.id
        self.entityType = recentlyPlayed.entityType
        self.entityId = recentlyPlayed.entityId
        self.playbackPercentage = recentlyPlayed.playbackPercentage
        self.lastPlayedAt = Temporal.DateTime.now()
        self.images = recentlyPlayed.images
        self.children = recentlyPlayed.children
    }
}

extension GraphQLRequest {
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
                owner
                children {
                  entityId
                  lastPlayedAt
                  playbackPercentage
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
