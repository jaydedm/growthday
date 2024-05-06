import Foundation
import Amplify

@Observable class LearnScreenModel {
    var courses: [Course] = []
    var replays: [Replay] = []
    var recentlyPlayed: [RecentPlayed] = []
    var document = """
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
    let recentPlayedOperation = "listRecentPlayeds"
    var recentlyPlayedDocument: String { """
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
    
    init() {
        Task {
            await fetchRecentlyPlayed()
            await fetchCoursesAndReplays()
        }
    }
    
    func fetchCoursesAndReplays() async {
        let request = GraphQLRequest<LearnScreenResponse>(document: document, responseType: LearnScreenResponse.self)
        
        do {
            let response = try await Amplify.API.query(request: request)
            switch response {
            case .success(let response):
                courses = response.courses.items.map { Course($0) }
                replays = response.replays.items.map { Replay($0) }
            case .failure(let errorMessage):
                print("Failed SearchMediaQuery: \(errorMessage)")
            }
        } catch let error {
            print("Error unwrapping SearchMediaQuery response: \(error)")
        }
    }
    
    func fetchRecentlyPlayed() async {
        do {
            let user = try await Amplify.Auth.getCurrentUser()
            let request = GraphQLRequest<RecentPlayedResponse>(
                document: recentlyPlayedDocument,
                variables: ["owner": user.userId],
                responseType: RecentPlayedResponse.self,
                decodePath: recentPlayedOperation
            )
            let response = try await Amplify.API.query(request: request)
            
            switch response {
            case .success(let response):
                print("recent response: \(response.items)")
                recentlyPlayed = response.items
            case .failure(let errorMessage):
                print("Failed SearchMediaQuery: \(errorMessage)")
            }
        } catch let error {
            print("Error unwrapping SearchMediaQuery response: \(error)")
        }
    }
}

struct RecentPlayedResponse: Codable {
    var items: [RecentPlayed]
}

struct LearnScreenResponse: Codable {
    var courses: SearchableResponse
    var replays: SearchableResponse
}
