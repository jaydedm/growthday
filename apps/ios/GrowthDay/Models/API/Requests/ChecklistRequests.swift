import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    
    static func getChecklistBy(date: Date) async -> GraphQLRequest<Items<Checklist>> {
        let owner = await AuthSessionModel.getCurrentUser()?.userId as Any
        let operationName = "listChecklists"
        let document = """
            query GetChecklistsBy($date: String, $owner: String!) {
              \(operationName)(date: {beginsWith: \(date.toYearMonthDay())}, owner: $owner) {
                items {
                  date
                  owner
                  items {
                    completed
                    deleted
                    itemId
                  }
                }
              }
            }
            """
        
        return GraphQLRequest<Items<Checklist>>(
            document: document,
            variables: ["date" : date.toYearMonthDay(), "owner": owner],
            responseType: Items<Checklist>.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func listRecurringItemsBy(frequency: ItemFrequency) async -> GraphQLRequest<Items<ChecklistItem>>{
        let owner = await AuthSessionModel.getCurrentUser()?.userId ?? ""
        let operationName = "listChecklistItemByOwnerAndFrequencyAndWeekday"
        let document = """
            query ListRecurringItemsBy {
              \(operationName)(
                owner: "\(owner)",
                frequencyWeekday: {beginsWith: {frequency: \(frequency.rawValue)}}
            ) {
                items {
                  date
                  endDate
                  frequency
                  id
                  owner
                  title
                  weekday
                  createdAt
                }
              }
            }
        """
        
        return GraphQLRequest<Items<ChecklistItem>>(
            document: document,
            responseType: Items<ChecklistItem>.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func listNonRecurringItemsBy(date: Date) async -> GraphQLRequest<Items<ChecklistItem>> {
        let owner = await AuthSessionModel.getCurrentUser()?.userId ?? ""
        let operationName = "listChecklistItemByOwnerAndDate"
        let document = """
            query ListNonRecurringChecklistItems {
              \(operationName)(
                owner: "\(owner)",
                date: {beginsWith: \(date.toYearMonthDay())},
                filter: {frequency: {eq: NONE}}
            )
                {
                    items {
                      owner
                      createdAt
                      date
                      endDate
                      frequency
                      id
                      title
                      weekday
                    }
                }
            }
        """
        
        return GraphQLRequest<Items<ChecklistItem>>(
            document: document,
            responseType: Items<ChecklistItem>.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
}
