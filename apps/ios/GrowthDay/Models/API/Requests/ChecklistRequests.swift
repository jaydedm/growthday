import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    
    static func getChecklistBy(date: Date) async -> GraphQLRequest<Items<Checklist>> {
        let owner = await AuthSessionModel.getCurrentUser()?.userId ?? ""
        let dateString = date.toYearMonthDay()
        let operationName = "listChecklists"
        let document = """
            query GetChecklistsBy {
              \(operationName)(date: {beginsWith: "\(dateString)"}, owner: "\(owner)") {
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
            responseType: Items<Checklist>.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func listRecurringItemsBy(frequency: ItemFrequency) async -> GraphQLRequest<Items<ChecklistItem>>{
        let owner = await AuthSessionModel.getCurrentUser()?.userId ?? ""
        let operationName = "listChecklistItemByOwnerAndFrequencyAndWeekday"
        let frequencyString = frequency.rawValue
        let document = """
            query ListRecurringItemsBy {
              \(operationName)(
                owner: "\(owner)",
                frequencyWeekday: {beginsWith: {frequency: \(frequencyString)}}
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
        let dateString = date.toYearMonthDay()
        let document = """
            query ListNonRecurringChecklistItems {
              \(operationName)(
                owner: "\(owner)",
                date: {beginsWith: "\(dateString)"},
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
    
    static func update(checklistItem: ChecklistItem) -> GraphQLRequest<ChecklistItem>? {
        let operationName = "updateChecklistItem"
        var document: String {
            """
            mutation UpdateChecklistItem($input: UpdateChecklistItemInput!) {
                updateChecklistItem(input: $input) {
                    date
                    endDate
                    frequency
                    owner
                    id
                    title
                    weekday
                }
            }
            """
        }
        
        var jsonObject: Any? = nil
        
        do {
            let data = try JSONEncoder().encode(UpdateChecklistItemInput(from: checklistItem))
            jsonObject = try JSONSerialization.jsonObject(with: data, options: [])
        } catch let encodingError as EncodingError {
            print("Encoding error in ChecklistRequests.update: \(encodingError.localizedDescription)")
            return nil
            // You can add more specific handling for different EncodingError cases here
        } catch let serializationError as NSError {
            print("JSON Serialization error in ChecklistRequests.update: \(serializationError.localizedDescription)")
            return nil
        } catch {
            print("Unexpected error in ChecklistRequests.update: \(error.localizedDescription)")
            return nil
        }
        
        return GraphQLRequest<ChecklistItem>(
            document: document,
            variables: ["input": jsonObject as Any],
            responseType: ChecklistItem.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
}

struct UpdateChecklistItemInput: Encodable {
    let date: Temporal.Date
    var endDate: Temporal.Date?
    var frequency: ItemFrequency
    let id: String
    var title: String
    var weekday: DayOfWeek
    
    init(from checkListItem: ChecklistItem) {
        self.date = checkListItem.date
        self.endDate = checkListItem.endDate
        self.frequency = checkListItem.frequency
        self.id = checkListItem.id
        self.title = checkListItem.title
        self.weekday = checkListItem.weekday
    }
}
