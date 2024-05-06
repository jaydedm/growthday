import Foundation
import Amplify

extension GraphQLRequest {
    static func getRecentPlayed(userId: String) -> GraphQLRequest<RecentPlayedResponse> {
        let recentPlayedOperation = "listRecentPlayeds"
        var recentlyPlayedDocument: String {
          """
            query List($owner: String) {
              \(recentPlayedOperation)(owner: $owner) {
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
        
        return GraphQLRequest<RecentPlayedResponse>(
            document: recentlyPlayedDocument,
            variables: ["owner": userId],
            responseType: RecentPlayedResponse.self,
            decodePath: recentPlayedOperation
        )
    }
}
