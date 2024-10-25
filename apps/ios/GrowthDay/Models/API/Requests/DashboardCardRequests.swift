import Amplify

extension GraphQLRequest {
    static func getDashboardCard() -> GraphQLRequest<DashboardCard> {
        let operationName = "getDashboardCard"
        let date = Temporal.Date.now().formattedAsYYYYMMDD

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
