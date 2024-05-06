import Foundation
import Amplify

extension GraphQLRequest {
    static func getCoursesAndReplays() -> GraphQLRequest<LearnScreenResponse> {
        let document = """
            query MyQuery {
              courses: searchEntities(filter: {entityType: {eq: "COURSE"}}, sort: {field: title, direction: asc}, limit: 40) {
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
              replays: searchEntities(filter: {entityType: {eq: "REPLAY"}}, sort: {field: title, direction: asc}, limit: 40) {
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
        """
            
        return GraphQLRequest<LearnScreenResponse>(
            document: document,
            responseType: LearnScreenResponse.self
        )
    }
}
