import Foundation
import Amplify

extension GraphQLRequest {
    static func searchEntities(query: String, limit: Int? = 15, nextToken: String? = nil) -> GraphQLRequest<SearchResponse> {
        let document = """
            query SearchQuery($limit: Int = 15, $query: String!, $nextToken: String = null) {
              searchEntities(
                limit: $limit
                filter: {
                  and: [
                    {
                      or: [{ entityType: { eq: "REPLAY" } }, { entityType: { eq: "COURSE" } }]
                    }
                    {
                      or: [{ title: { matchPhrase: $query } }, { description: { matchPhrase: $query } }]
                    }
                  ]
                },
                nextToken: $nextToken
              ) {
                items {
                  id
                  slugId
                  title
                  description
                  entityType
                  entityVisibility
                  order
                  images(filter: { imageType: { eq: BACKGROUND } }) {
                    items {
                      id
                      url
                      imageType
                    }
                  }
                  playbackContents {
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
                nextToken
                total
              }
            }
        """
        
        return GraphQLRequest<SearchResponse>(
            document: document,
            variables: ["query": query, "limit": limit as Any, "nextToken": nextToken as Any],
            responseType: SearchResponse.self
        )
    }
}
