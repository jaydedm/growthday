import Foundation
import Amplify

extension GraphQLRequest {
    static func getRecentPlayed(userId: String) -> GraphQLRequest<RecentlyPlayedResponse> {
        let recentlyPlayedOperation = "listRecentPlayeds"
        var recentlyPlayedDocument: String {
          """
            query List($owner: String) {
              \(recentlyPlayedOperation)(owner: $owner) {
                items {
                  owner
                  entityId
                  lastPlayedAt
                  playbackPercentage
                  entity {
                    id
                    slugId
                    title
                    description
                    entityType
                    entityVisibility
                    order
                    images(filter: {imageType: {eq: BACKGROUND}}) {
                      items {
                        id
                        url
                        imageType
                      }
                    }
                    playbackContents(filter: {assetType: {eq: WISTIA_ID}}) {
                      items {
                        locator
                        id
                        title
                        entityId
                        assetType
                      }
                    }
                    children {
                      items {
                        id
                        slugId
                        title
                        description
                        entityType
                        entityVisibility
                        order
                        images(filter: {imageType: {eq: BACKGROUND}}) {
                          items {
                            id
                            url
                            imageType
                          }
                        }
                        playbackContents(filter: {assetType: {eq: WISTIA_ID}}) {
                          items {
                            locator
                            id
                            title
                            entityId
                            assetType
                         }
                        }
                        children {
                          items {
                            id
                            slugId
                            title
                            description
                            entityType
                            entityVisibility
                            order
                            images(filter: {imageType: {eq: BACKGROUND}}) {
                              items {
                                id
                                url
                                imageType
                              }
                            }
                            playbackContents(filter: {assetType: {eq: WISTIA_ID}}) {
                              items {
                                locator
                                id
                                title
                                entityId
                                assetType
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
        """
        }
        
        return GraphQLRequest<RecentlyPlayedResponse>(
            document: recentlyPlayedDocument,
            variables: ["owner": userId],
            responseType: RecentlyPlayedResponse.self,
            decodePath: recentlyPlayedOperation
        )
    }
}
