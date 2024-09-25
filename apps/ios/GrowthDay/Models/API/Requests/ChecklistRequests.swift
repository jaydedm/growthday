import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    
    static func getChecklistBy(date: Date) async -> GraphQLRequest<Checklist?> {
        let owner = await AuthSessionModel.getCurrentUser()?.userId ?? ""
        let dateString = date.toYearMonthDay()
        let operationName = "getChecklist"
        let document = """
            query GetChecklist(
                $owner: String!,
                $date: String!
            ) {
                \(operationName)(owner: $owner, date: $date) {
                    started
                    completed
                    owner
                    date
                    items {
                      completed
                      deleted
                      itemId
                      order
                    }
                }
            }
            """
        
        return GraphQLRequest<Checklist?>(
            document: document,
            variables: ["owner": owner, "date": dateString],
            responseType: Checklist?.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func listRecurringItemsBy(frequency: ItemFrequency, nextToken: String?) async -> GraphQLRequest<Items<ChecklistItem>>{
        let owner = await AuthSessionModel.getCurrentUser()?.userId ?? ""
        let operationName = "listChecklistItemByOwnerAndFrequencyAndWeekday"
        let frequencyString = frequency.rawValue
        let document = """
            query ListRecurringItemsBy($nextToken: String = null) {
              \(operationName)(
                owner: "\(owner)",
                frequencyWeekday: {beginsWith: {frequency: \(frequencyString)}},
                limit: 1000,
                nextToken: $nextToken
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
                },
                nextToken
              }
            }
        """
        
        return GraphQLRequest<Items<ChecklistItem>>(
            document: document,
            variables: ["nextToken" : nextToken as Any],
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
                date: {eq: "\(dateString)"},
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
                    },
                    nextToken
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
        } catch {
            print("Unexpected error in ChecklistRequests.update ChecklistItem: \(error.localizedDescription)")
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
    
    static func update(checklist: Checklist) -> GraphQLRequest<Checklist>? {
        let operationName = "updateChecklist"
        var document: String {
            """
            mutation UpdateChecklist($input: UpdateChecklistInput!) {
                \(operationName)(input: $input) {
                    completed
                    started
                    date
                    items {
                        completed
                        deleted
                        itemId
                        order
                    }
                    owner
                }
            }
            """
        }
        
        var jsonObject: Any? = nil
        
        do {
            let data = try JSONEncoder().encode(UpdateChecklistInput(from: checklist))
            jsonObject = try JSONSerialization.jsonObject(with: data, options: [])
        } catch {
            print("Unexpected error in ChecklistRequests.update Checklist: \(error.localizedDescription)")
            return nil
        }
        
        return GraphQLRequest<Checklist>(
            document: document,
            variables: ["input" : jsonObject as Any],
            responseType: Checklist.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
}

struct UpdateChecklistItemInput: Encodable {
    let date: String
    var endDate: String?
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

struct UpdateChecklistInput: Encodable {
    var completed: Bool? = false
    var started: Bool? = false
    let date: String
    var items: [ItemCompletion?]?
    let owner: String
    
    init(from checklist: Checklist) {
        self.completed = checklist.completed
        self.started = checklist.started
        self.date = checklist.date
        self.items = checklist.items
        self.owner = checklist.owner
    }
}
