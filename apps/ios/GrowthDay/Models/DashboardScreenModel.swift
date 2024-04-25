import Foundation
import Amplify

@Observable class DashboardScreenModel {
    var dailyFire: DailyFire?
    var dailyFireDocument = """
        query MyQuery($currentDate: String) {
          searchEntities(filter: {entityType: {eq: "DAILYFIRE"}, publishAt: { lte: $currentDate, exists: true }}, sort: {field: publishAt}, limit: 1) {
            nextToken
            items {
              title
              description
              publishAt
              playbackContents {
                items {
                  locator
                }
              }
              entityType
              id
            }
          }
        }
    """
    
    init() {
        Task {
            await fetchDailyFire()
        }
    }
    
    func fetchDailyFire() async {
        let timezone = TimeZone.current
        let dateFormatter = DateFormatter()
        dateFormatter.dateFormat = "yyyy-MM-dd"
        dateFormatter.timeZone = TimeZone.current
        let now = Date()
        let date = dateFormatter.string(from: now)
        
        let request = GraphQLRequest<SearchEntitiesResponse>(
            document: dailyFireDocument,
            variables: ["currentDate": date],
            responseType: SearchEntitiesResponse.self
        )
        
        do {
            let response = try await Amplify.API.query(request: request)
            switch response {
            case .success(let response):
                if let dailyFireSearchable = response.searchEntities.items.first {
                    dailyFire = DailyFire(dailyFireSearchable)
                }
            case .failure(let errorMessage):
                print("Failed SearchMediaQuery: \(errorMessage)")
            }
        } catch let error {
            print("Error unwrapping SearchMediaQuery response: \(error)")
        }
    }
}
