import Foundation
import Amplify

@Observable class LearnScreenModel {
    var courses: [MediaItem] = []
    var replays: [MediaItem] = []
    var document = """
        query MyQuery {
          courses: searchMedia(filter: {mediaType: {eq: "COURSE"}}, sort: {field: title, direction: asc}, limit: 12) {
            items {
              id
              title
              images(filter: {imageType: {eq: BACKGROUND}}) {
                items {
                  url
                }
              }
            }
          }
          replays: searchMedia(filter: {mediaType: {eq: "REPLAY"}}, sort: {field: title, direction: asc}, limit: 12) {
            items {
              id
              title
              images(filter: {imageType: {eq: BACKGROUND}}) {
                items {
                  url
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

// Will break these models out into their own files when they become reusable
struct MediaItem: Codable, Identifiable {
    let id: String
    let title: String
    let images: ImageResponse
}

struct ImageResponse: Codable {
    let items: [GDImage]
}

struct GDImage: Codable {
    let url: String
}

struct MediaItemsResponse: Codable {
    let nextToken: String?
    let items: [MediaItem]
}

struct CourseAndReplaySearchResponse: Codable {
    let courses: MediaItemsResponse
    let replays: MediaItemsResponse
}
