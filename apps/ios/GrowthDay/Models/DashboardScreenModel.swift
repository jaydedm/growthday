import Foundation
import Amplify

@Observable class DashboardScreenModel {
    var dailyFire: DailyFire?
    var operationName = "searchEntities"
    var dailyFireDocument: String {
      """
          query MyQuery($currentDate: String) {
            \(operationName)(filter: {entityType: {eq: "DAILYFIRE"}, publishAt: { lte: $currentDate, exists: true }}, sort: {field: publishAt}, limit: 1) {
              nextToken
              items {
                entityType
                id
                slugId
                title
                description
                entityVisibility
                order
                publishAt
                playbackContents {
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
    }
    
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
        
        let request = GraphQLRequest<SearchableResponse>(
            document: dailyFireDocument,
            variables: ["currentDate": date],
            responseType: SearchableResponse.self,
            decodePath: operationName
        )
        
        do {
            let response = try await Amplify.API.query(request: request)
            switch response {
            case .success(let response):
                if let dailyFireEntity = response.items.first {
                    dailyFire = DailyFire(dailyFireEntity)
                }
            case .failure(let errorMessage):
                print("Failed SearchMediaQuery: \(errorMessage)")
            }
        } catch let error {
            print("Error unwrapping SearchMediaQuery response: \(error)")
        }
    }
}
