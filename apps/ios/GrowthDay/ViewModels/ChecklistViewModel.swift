import Foundation
import Amplify

@Observable
class ChecklistViewModel {
    var selectedDate: Date = Date()
    var completableChecklistItems: [String: CompletableChecklistItem] = [:]
    var checklist: Checklist?
    var checklistItems: [String: ChecklistItem] = [:]
    var dailyChecklistItems: [String: ChecklistItem] = [:]
    var isLoading = true
    var newItemCount = 0
    
    var placeholderItemCount: Int {
        let nonDeletedItems = completableChecklistItems.values.filter { !($0.itemCompletion.deleted ?? false) }
        return max(0, 3 - nonDeletedItems.count) + newItemCount
    }
    
    func decrementNewItemCount() {
        newItemCount = max(0, newItemCount - 1)
    }
    
    private func getDailyChecklistItems() async {
        if let dailyItemsResponse = await GrowthDayAPI.query(request: .listRecurringItemsBy(frequency: .daily)) {
            dailyChecklistItems = Dictionary(uniqueKeysWithValues: dailyItemsResponse.items.map { ($0.id, $0) })
        } else {
            return
        }
    }
    
    private func getChecklistItemsByDate() async {
        if let checklistItemsResponse = await GrowthDayAPI.query(request: .listNonRecurringItemsBy(date: selectedDate)) {
            checklistItems = Dictionary(uniqueKeysWithValues: checklistItemsResponse.items.map { ($0.id, $0) })
        } else {
            return
        }
    }
    
    private func getChecklistByDate() async {
        if let checklistResposne = await GrowthDayAPI.query(request: .getChecklistBy(date: selectedDate)) {
            checklist = checklistResposne.items.first
        } else {
            return
        }
    }
    
    private func deriveCompletableChecklistItems() {
        do {
            let itemCompletionMap = checklist?.items?.reduce(into: [String: ItemCompletion]()) { dict, item in
                dict[item?.itemId] = item
            } ?? [:]

            let selectedTemporalDate = try Temporal.Date(iso8601String: selectedDate.ISO8601Format())
            
            let filteredDailyItems = dailyChecklistItems.values.filter { item in
                item.date <= selectedTemporalDate &&
                (item.endDate == nil || item.endDate! >= selectedTemporalDate)
            }
            
            let allItems = filteredDailyItems + checklistItems.values
            
            completableChecklistItems = allItems.reduce(into: [String: CompletableChecklistItem]()) { dict, checklistItem in
                let itemCompletion = itemCompletionMap[checklistItem.id] ?? ItemCompletion(
                    itemId: checklistItem.id,
                    completed: false,
                    deleted: false
                )
                dict[checklistItem.id] = CompletableChecklistItem(checklistItem: checklistItem, itemCompletion: itemCompletion)
            }
        } catch {
            print("Error occurred in deriveCompletableChecklistItems: \(error)")
        }
    }
    
    func buildChecklistForDate() async {
        isLoading = true
        newItemCount = 0
        await getChecklistItemsByDate()
        await getChecklistByDate()
        deriveCompletableChecklistItems()
        isLoading = false
    }
    
    func add(taskName: String) async {
        do {
            let date = try Temporal.Date(iso8601String: selectedDate.ISO8601Format())
            if let owner = await AuthSessionModel.getCurrentUser()?.userId {
                
                let checkListItem = ChecklistItem(
                    owner: owner,
                    title: taskName,
                    frequency: .none,
                    date: date,
                    weekday: .none
                )
                
                
                let itemCompletion = ItemCompletion(
                    itemId: checkListItem.id,
                    completed: false,
                    deleted: false
                )
                
                checklistItems[checkListItem.id] = checkListItem
                
                decrementNewItemCount()
                
                await upsertChecklist(itemCompletion: itemCompletion)
                
                _ = await GrowthDayAPI.mutate(request: .create(checkListItem))
            }
        } catch {
            print("Error adding task: \(error)")
        }
    }
    
    private func upsertChecklist(itemCompletion: ItemCompletion) async {
        
        guard let owner = await AuthSessionModel.getCurrentUser()?.userId else {
            return
        }
        
        var updatedItemCompletions = checklist?.items ?? []
        
        if let index = updatedItemCompletions.firstIndex(where: { $0?.itemId == itemCompletion.itemId }) {
            updatedItemCompletions[index] = itemCompletion
        } else {
            updatedItemCompletions.append(itemCompletion)
        }
        
        if var checklist = self.checklist {
            
            checklist.items = updatedItemCompletions
            self.checklist = checklist
            deriveCompletableChecklistItems()
            _ = await GrowthDayAPI.mutate(request: .update(checklist))
            
        } else {
            
            do {
                
                let date = try Temporal.Date(iso8601String: selectedDate.ISO8601Format())
                let newChecklist = Checklist(
                    owner: owner,
                    date: date,
                    items: [itemCompletion]
                )
                self.checklist = newChecklist
                deriveCompletableChecklistItems()
                _ = await GrowthDayAPI.mutate(request: .create(newChecklist))
                
            } catch {
                print("Error creating new checklist \(error)")
            }
        
        }
    }
    
    func delete(itemId: String) async {
        guard let completableItem = completableChecklistItems[itemId] else { return }
        
        let updatedItemCompletion = ItemCompletion(
            itemId: completableItem.itemCompletion.itemId,
            completed: completableItem.itemCompletion.completed,
            deleted: true
        )
        
        let updatedCompletableItem = CompletableChecklistItem(
            checklistItem: completableItem.checklistItem,
            itemCompletion: updatedItemCompletion
        )
        
        completableChecklistItems[itemId] = updatedCompletableItem
        
        await upsertChecklist(itemCompletion: updatedItemCompletion)
    }
    
    /**
     Updates ItemCompletion.completed for the ChecklistItem with the given itemId,
     and updates/creates the Checklist for the selected date in the DB.
     */
    func setItemCompleted(itemId: String, isComplete: Bool) async {
        guard let completableItem = completableChecklistItems[itemId] else { return }
        
        let updatedItemCompletion = ItemCompletion(
            itemId: completableItem.itemCompletion.itemId,
            completed: isComplete,
            deleted: completableItem.itemCompletion.deleted ?? false
        )
        
        let updatedCompletableItem = CompletableChecklistItem(
            checklistItem: completableItem.checklistItem,
            itemCompletion: updatedItemCompletion
        )
        completableChecklistItems[itemId] = updatedCompletableItem
    
        await upsertChecklist(itemCompletion: updatedItemCompletion)
    }
    
    func setItemRecurrence(itemId: String, frequency: ItemFrequency) async {
        guard let checklistItem = completableChecklistItems[itemId]?.checklistItem else { return }
        do {
            
            let date = try Temporal.Date(iso8601String: selectedDate.ISO8601Format())
            var updatedChecklistItem = checklistItem
            updatedChecklistItem.endDate = frequency == .none ? nil : date
            updatedChecklistItem.frequency = frequency
            
            dailyChecklistItems.removeValue(forKey: itemId)
            checklistItems.removeValue(forKey: itemId)
            
            switch frequency {
            case .daily:
                dailyChecklistItems[itemId] = updatedChecklistItem
            case .none:
                checklistItems[itemId] = updatedChecklistItem
            default:
                break
            }
            
            deriveCompletableChecklistItems()
        
            _ = await GrowthDayAPI.mutate(request: .update(updatedChecklistItem))
        } catch {
            print("Error creating new checklist \(error)")
        }
    }
}

struct CompletableChecklistItem {
    let checklistItem: ChecklistItem
    let itemCompletion: ItemCompletion
}
