import Foundation
import Amplify

@Observable class LearnScreenModel {
    var courses: [MediaItem] = []
    var replays: [MediaItem] = []
    var document = """
        query MyQuery {
          courses: searchMedia(filter: {mediaType: {eq: "COURSE"}}, sort: {field: title, direction: asc}, limit: 40) {
            items {
              id
              title
              description
              mediaType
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
              childRelationships {
                medias {
                  items {
                    id
                    title
                    description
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
          replays: searchMedia(filter: {mediaType: {eq: "REPLAY"}}, sort: {field: title, direction: asc}, limit: 40) {
            items {
              id
              title
              description
              mediaType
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
        let request = GraphQLRequest<CourseAndReplaySearchResponse>(document: document, responseType: CourseAndReplaySearchResponse.self)
        
        do {
            let response = try await Amplify.API.query(request: request)
            switch response {
            case .success(let response):
                courses = response.courses.items
                replays = response.replays.items
            case .failure(let errorMessage):
                print("Failed SearchMediaQuery: \(errorMessage)")
            }
        } catch let error {
            print("Error unwrapping SearchMediaQuery response: \(error)")
        }
    }
}

struct CourseAndReplaySearchResponse: Codable {
    let courses: MediaItemsResponse
    let replays: MediaItemsResponse
}
