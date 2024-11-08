import Amplify
import Foundation

extension GraphQLRequest {
    static func getDashboardCard() -> GraphQLRequest<DashboardCard> {
        let operationName = "getDashboardCard"
        let date = Date().formattedAsYYYYMMDD
        

        var document: String {
          """
              query GetDashboardCard($date: AWSDate!) {
                \(operationName)(date: $date) {
                  date
                  children {
                    items {
                      assessmentType
                      createdAt
                      customPrompt
                      date
                      entityId
                      id
                      order
                      type
                      image {
                        cdnId
                        height
                        url
                        width
                      }
                    }
                  }
                }
              }
          """
        }
        
        return GraphQLRequest<DashboardCard>(
            document: document,
            variables: ["date": date],
            responseType: DashboardCard.self,
            decodePath: operationName
        )
    }
}
