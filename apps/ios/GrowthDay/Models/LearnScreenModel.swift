import Foundation
import Amplify

@Observable class LearnScreenModel {
    var courses: [Course] = []
    var replays: [Replay] = []
    var document = """
        query MyQuery {
          courses: searchEntities(filter: {entityType: {eq: "COURSE"}}, sort: {field: title, direction: asc}, limit: 40) {
            items {
              id
              slugId
              title
              description
              entityType
              images(filter: {imageType: {eq: BACKGROUND}}) {
                items {
                  url
                }
              }
              playbackContents(filter: {assetType: {eq: WISTIA_ID}}) {
                items {
                  locator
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
                  images(filter: {imageType: {eq: BACKGROUND}}) {
                    items {
                      url
                    }
                  }
                  playbackContents(filter: {assetType: {eq: WISTIA_ID}}) {
                    items {
                      locator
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
                      images(filter: {imageType: {eq: BACKGROUND}}) {
                        items {
                          url
                        }
                      }
                      playbackContents(filter: {assetType: {eq: WISTIA_ID}}) {
                        items {
                          locator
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
              images(filter: {imageType: {eq: BACKGROUND}}) {
                items {
                  url
                }
              }
              playbackContents(filter: {assetType: {eq: WISTIA_ID}}) {
                items {
                  locator
                  assetType
                }
              }
            }
          }
        }
    """
    
    init() {
        Task {
            await fetch()
        }
    }
    
    func fetch() async {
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
}

struct LearnScreenResponse: Codable {
    var courses: SearchableResponse
    var replays: SearchableResponse
}
