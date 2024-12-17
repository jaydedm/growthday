import Foundation
import Amplify

@Observable
@MainActor
class ChecklistViewModel {
    let checklistItemTitleCharLimit = 300
    @ObservationIgnored
    var selectedDate: Date = Date()
    @ObservationIgnored
    var checklist: Checklist?
    @ObservationIgnored
    var checklistItems: [String: ChecklistItem] = [:]
    @ObservationIgnored
    var dailyChecklistItems: [String: ChecklistItem] = [:]
    
    var placeholderItems: [ChecklistItem] = []
    var sortedCompletableItems: [CompletableChecklistItem] = []
    var isLoading = true
    var isCelebrationPresented = false
    var completableChecklistItems: [String: CompletableChecklistItem] = [:] {
        didSet {
            sortCompletableItems()
        }
    }
    @ObservationIgnored
    private var source: ChecklistViewSource

    init(source: ChecklistViewSource){
        self.source = source
    }
    
    private func sortCompletableItems() {
        sortedCompletableItems = completableChecklistItems.values
            .sorted { item1, item2 in
                let frequencyOrder: [ItemFrequency] = [.daily, .none]
                
                guard let frequency1 = frequencyOrder.firstIndex(of: item1.checklistItem.frequency),
                      let frequency2 = frequencyOrder.firstIndex(of: item2.checklistItem.frequency) else {
                    return false
                }
                
                if frequency1 == frequency2 {
                    if  let date1 = item1.checklistItem.createdAt, let date2 = item2.checklistItem.createdAt{
                        return date1 < date2
                    }
                }
                
                return frequency1 < frequency2
            }
    }
    
    func getDailyChecklistItems(nextToken: String?) async {
        if let dailyItemsResponse = await GrowthDayAPI.query(request: .listRecurringItemsBy(frequency: .daily, nextToken: nextToken)) {
            let items = Dictionary(uniqueKeysWithValues: dailyItemsResponse.items.map { ($0.id, $0) })
            dailyChecklistItems = dailyChecklistItems.merging(items) { (existing, new) in
                existing
            }
            if dailyItemsResponse.nextToken != nil {
                await getDailyChecklistItems(nextToken: dailyItemsResponse.nextToken)
            }
        }
    }

    func buildChecklistForDate() async {
        await getChecklistItemsByDate()
        await getChecklistByDate()
        deriveCompletableChecklistItems()
    }
    
    /// Sets Checklist.started or Checklist.completed and shouldShowCelebrationMessage
    /// depending on the number of Checklist.Items (ItemCompletions) with completed == true
    func setChecklistStatus() {
        let completedTaskCount = checklist?.items?.filter { itemCompletion in
            itemCompletion?.completed == true &&
            itemCompletion?.deleted == false
        }.count ?? 0
        
        // If user has completed at least one item on their checklist, mark today's checklist
        // as started
        if completedTaskCount + 1 >= 1 && checklist?.started != true {
            checklist?.started = true
        }
        
        // If user has completed exactly three items on their checklist, mark today's checklist
        // as completed, and set shouldShowCelebrationMessage to true. This sheet should only
        // be presented to the first time they complete three items for the day's checklist
        if completedTaskCount + 1 == 3 && checklist?.completed != true {
            checklist?.completed = true
            isCelebrationPresented = true
        }
    }
    
    func addPlaceholderItem() -> ChecklistItem {
        let placeholder = ChecklistItem(
            owner: "",
            title: "New Item",
            frequency: .none,
            date: selectedDate.toYearMonthDay(),
            weekday: .none
        )
        placeholderItems.append(placeholder)
        return placeholder
    }
    
    func add(placeholder: ChecklistItem) {
        Task {
            guard let owner = await AuthSessionModel.getCurrentUser()?.userId else { return }
            var checklistItem = placeholder
            let itemCompletion = buildItemCompletion(for: checklistItem.id)
            
            checklistItem.owner = owner
            if let index = placeholderItems.firstIndex(where: { $0.id == placeholder.id }) {
                placeholderItems.remove(at: index)
            }
            checklistItems[checklistItem.id] = checklistItem
            completableChecklistItems[checklistItem.id] = CompletableChecklistItem(
                checklistItem: checklistItem,
                itemCompletion: itemCompletion
            )
            
            await upsertChecklist(newItemCompletions: [itemCompletion])
            _ = await GrowthDayAPI.mutate(request: .create(checklistItem, authMode: .amazonCognitoUserPools))
            UserDefaults.standard.set(source.rawValue, forKey: "refetch-checklist")
        }
    }

    /// Deletes the item with the given itemId from the checklist for the selected date.
    /// If it's a non-recurring item, or it is a recurring item and includeAllFutureInstances is false, simply set the Checklist.ItemCompletion.deleted = true
    /// for the ChecklistItem
    /// If it's a recurring item, in order to keep it from showing up on Checklists for future dates, we set the end date so that will be filtered out in deriveCompletableChecklistItems
    func delete(itemId: String, includeAllFutureInstances: Bool = false) {
        guard let completableItem = completableChecklistItems[itemId] else { return }
        
        if includeAllFutureInstances {
            
            // Set the end date so that this recurring task will not appear on Checklists for future dates
            var updatedChecklistItem = completableItem.checklistItem
            updatedChecklistItem.endDate = Date().toYearMonthDay()
            
            // Update local state with the updated recurring checklist item
            dailyChecklistItems[itemId] = updatedChecklistItem
            
            // Remove the CompletableChecklistItem from local state and regenerate completable items to update the checklist UI
            completableChecklistItems.removeValue(forKey: itemId)
            deriveCompletableChecklistItems()
            
            // Update the recurring ChecklistItem in the DB
            if let request = GraphQLRequest<ChecklistItem>.update(checklistItem: updatedChecklistItem) {
                Task {
                    _ = await GrowthDayAPI.mutate(request: request)
                    UserDefaults.standard.set(source.rawValue, forKey: "refetch-checklist")
                }
            }
        } else {
            
            // Update the ChecklistItem's ItemCompletion for this checklist with deleted = true
            let updatedItemCompletion = ItemCompletion(
                itemId: completableItem.itemCompletion.itemId,
                completed: completableItem.itemCompletion.completed,
                deleted: true
            )
            deriveCompletableChecklistItems()
            Task {
                await upsertChecklist(newItemCompletions: [updatedItemCompletion])
            }
        }
    }
    
    func setItemRecurrence(itemId: String, frequency: ItemFrequency) {
        guard let checklistItem = completableChecklistItems[itemId]?.checklistItem else { return }
        
        var updatedChecklistItem = checklistItem
        updatedChecklistItem.frequency = frequency

        checklistItems.removeValue(forKey: itemId)
        dailyChecklistItems[itemId] = updatedChecklistItem
        
        deriveCompletableChecklistItems()
        if let request = GraphQLRequest<ChecklistItem>.update(checklistItem: updatedChecklistItem) {
            Task {
                _ = await GrowthDayAPI.mutate(request: request)
                UserDefaults.standard.set(source.rawValue, forKey: "refetch-checklist")
            }
        }
    }
    
    /// Sets the endDate of the recurring ChecklistItem with the given itemId, updates the local dailyChecklistItems dict with the change,
    /// and creates a new non-recurring item with the same title to take its place
    func removeItemRecurrence(itemId: String) {
        guard let completableItem = completableChecklistItems[itemId] else { return }
        
        var updatedChecklistItem = completableItem.checklistItem
        
        let newChecklistItem = buildChecklistItem(
            taskName: completableItem.checklistItem.title,
            owner: completableItem.checklistItem.owner
        )
        let newItemCompletion = ItemCompletion(
            itemId: newChecklistItem.id,
            completed: completableItem.itemCompletion.completed,
            deleted: completableItem.itemCompletion.deleted,
            order: completableItem.itemCompletion.order
        )
            
        updatedChecklistItem.endDate = Date().toYearMonthDay()
        dailyChecklistItems[itemId] = updatedChecklistItem
        checklistItems[newChecklistItem.id] = newChecklistItem
        
        if let request = GraphQLRequest<ChecklistItem>.update(checklistItem: updatedChecklistItem) {
            Task {
                await upsertChecklist(newItemCompletions: [newItemCompletion])
                _ = await GrowthDayAPI.mutate(request: .create(newChecklistItem, authMode: .amazonCognitoUserPools))
                _ = await GrowthDayAPI.mutate(request: request)
                UserDefaults.standard.set(source.rawValue, forKey: "refetch-checklist")
            }
        }
    }
    
    /// Gets placeholder ChecklistItems ready for use in ChecklistContent.swift.
    ///
    /// Per business requirements, there should always be a minimum of 3 items on a checklist for a given date. (Placeholder or otherwise)
    ///
    /// If the user hasn't added items to their checklist yet, there should be 3 placeholder items
    ///
    /// If the number of checklist items is >= 3, no placeholder items will be present on the checklist.
    func preparePlaceholderItems() {
        let desiredPlaceholderCount = max(0, 3 - sortedCompletableItems.count)
        
        // Add placeholder items if needed
        while placeholderItems.count < desiredPlaceholderCount {
            _ = addPlaceholderItem()
        }
    }
    
    func refreshChecklistItems() async {
        Task { @MainActor in
            isLoading = true
            await getDailyChecklistItems(nextToken: nil)
            await buildChecklistForDate()
            preparePlaceholderItems()
            isLoading = false
        }
    }
    
    func onSelectedDateChange(newDate: Date) {
        Task {
            placeholderItems.removeAll()
            selectedDate = newDate
            await refreshChecklistItems()
        }
    }
    
    func changeTaskTitle(itemId: String, newTitle: String, includeAllFutureInstances: Bool = false) {
        guard let completableItem = completableChecklistItems[itemId] else { return }
        var originalChecklistItem = completableItem.checklistItem
        
        // For non-recurring items, we just update the title of the ChecklistItem
        if completableItem.checklistItem.frequency == .none {
            
            originalChecklistItem.title = newTitle
            checklistItems[itemId] = originalChecklistItem
            deriveCompletableChecklistItems()
            
            if let request = GraphQLRequest<ChecklistItem>.update(checklistItem: originalChecklistItem) {
                Task {
                    _ = await GrowthDayAPI.mutate(request: request)
                    UserDefaults.standard.set(source.rawValue, forKey: "refetch-checklist")
                }
            }
            
            return
            
        } else {
            
            // The item that will replace the current recurring task
            var newChecklistItem = ChecklistItem(
                owner: completableItem.checklistItem.owner,
                title: newTitle,
                frequency: .daily,
                date: selectedDate.toYearMonthDay(),
                weekday: .none,
                createdAt: originalChecklistItem.createdAt
            )
            
            // The ItemCompletion for the replacement item - used to retain completion status, order, etc
            // when changing the title
            let newItemCompletion = ItemCompletion(
                itemId: newChecklistItem.id,
                completed: completableItem.itemCompletion.completed,
                deleted: completableItem.itemCompletion.deleted,
                order: completableItem.itemCompletion.order
            )
            
            // If the user chooses to rename the recurring task for the current day and all future days,
            // set the endDate for the current recurring task, and create a new recurring task with the new title.
            if includeAllFutureInstances {
        
                originalChecklistItem.endDate = Date().toYearMonthDay()
                completableChecklistItems.removeValue(forKey: itemId)
                dailyChecklistItems[itemId] = originalChecklistItem
                dailyChecklistItems[newChecklistItem.id] = newChecklistItem
                completableChecklistItems[newChecklistItem.id] = CompletableChecklistItem(
                    checklistItem: newChecklistItem,
                    itemCompletion: newItemCompletion
                )
                
                if let request = GraphQLRequest<ChecklistItem>.update(checklistItem: originalChecklistItem) {
                    let capturedNewChecklistItem = newChecklistItem
                    Task {
                        await upsertChecklist(newItemCompletions: [newItemCompletion])
                        _ = await GrowthDayAPI.mutate(request: .create(capturedNewChecklistItem, authMode: .amazonCognitoUserPools))
                        _ = await GrowthDayAPI.mutate(request: request)
                        UserDefaults.standard.set(source.rawValue, forKey: "refetch-checklist")
                    }
                }
                
            } else {
                
                // Update ItemCompletion for the current recurring; set deleted == true so it
                // no longer appears on the day's checklist.
                let updatedItemCompletion = ItemCompletion(
                    itemId: itemId,
                    completed: completableItem.itemCompletion.completed,
                    deleted: true,
                    order: completableItem.itemCompletion.order
                )
                
                // Set the frequency of the replacement task to .none, since this change should only
                // apply to the item for today's checklist
                newChecklistItem.frequency = .none
                checklistItems[newChecklistItem.id] = newChecklistItem
                let capturedNewChecklistItem = newChecklistItem
                Task {
                    await upsertChecklist(newItemCompletions: [newItemCompletion, updatedItemCompletion])
                    _ = await GrowthDayAPI.mutate(request: .create(capturedNewChecklistItem, authMode: .amazonCognitoUserPools))
                    UserDefaults.standard.set(source.rawValue, forKey: "refetch-checklist")
                }
            }
            
            if let request = GraphQLRequest<ChecklistItem>.update(checklistItem: originalChecklistItem) {
                Task {
                    _ = await GrowthDayAPI.mutate(request: request)
                    UserDefaults.standard.set(source.rawValue, forKey: "refetch-checklist")
                }
            }
        }
    }
    
    private func getChecklistItemsByDate() async {
        if let response = await GrowthDayAPI.query(request: .listNonRecurringItemsBy(date: selectedDate)) {
            checklistItems = Dictionary(uniqueKeysWithValues: response.items.map { ($0.id, $0) })
        }
    }

    private func getChecklistByDate() async {
        if let response = await GrowthDayAPI.query(request: .getChecklistBy(date: selectedDate)) {
            checklist = response
        }
    }
    
    private func deriveCompletableChecklistItems() {
        let itemCompletionMap = checklist?.items?.reduce(into: [:]) { $0[$1?.itemId] = $1 } ?? [:]
        let dateString = selectedDate.toYearMonthDay()

        let filteredDailyItems = dailyChecklistItems.values.filter { item in
            item.date <= dateString &&
            (item.endDate == nil || (item.endDate.map { endDate in endDate > dateString }) == true)
        }

        let allItems = filteredDailyItems + checklistItems.values

        completableChecklistItems = allItems.reduce(into: [:]) { dict, item in
            let itemCompletion = itemCompletionMap[item.id] ?? buildItemCompletion(for: item.id)
            if !(itemCompletion.deleted ?? false) {
                dict[item.id] = CompletableChecklistItem(checklistItem: item, itemCompletion: itemCompletion)
            }
        }
    }

    private func upsertChecklist(newItemCompletions: [ItemCompletion]) async {
        var updatedItemCompletionMap = checklist?.items?.reduce(into: [:]) { $0[$1?.itemId] = $1 } ?? [:]
        let newItemCompletionMap = newItemCompletions.reduce(into: [:]) { $0[$1.itemId] = $1 }
        
        newItemCompletionMap.values.forEach { item in
            updatedItemCompletionMap[item.itemId] = item
        }

        if var existingChecklist = checklist {
            existingChecklist.items = Array(updatedItemCompletionMap.values)
            checklist = existingChecklist
            deriveCompletableChecklistItems()
            guard let request = GraphQLRequest<Checklist>.update(checklist: existingChecklist) else {
                return
            }
            _ = await GrowthDayAPI.mutate(request: request)
            UserDefaults.standard.set(source.rawValue, forKey: "refetch-checklist")
        } else {
            guard let owner = await AuthSessionModel.getCurrentUser()?.userId else { return }
          let newChecklist = Checklist(owner: owner, date: selectedDate.toYearMonthDay(), items: Array(updatedItemCompletionMap.values))
            checklist = newChecklist
            deriveCompletableChecklistItems()
            _ = await GrowthDayAPI.mutate(request: .create(newChecklist, authMode: .amazonCognitoUserPools))
            UserDefaults.standard.set(source.rawValue, forKey: "refetch-checklist")
        }
    }

    private func buildChecklistItem(taskName: String, owner: String) -> ChecklistItem {
        ChecklistItem(
            owner: owner,
            title: taskName,
            frequency: .none,
            date: selectedDate.toYearMonthDay(),
            weekday: .none
        )
    }

    private func buildItemCompletion(for itemId: String) -> ItemCompletion {
        ItemCompletion(itemId: itemId, completed: false, deleted: false)
    }
    
    /**
     Updates ItemCompletion.completed for the ChecklistItem with the given itemId,
     and updates/creates the Checklist for the selected date in the DB.
     */
    func setItemCompleted(itemId: String, isComplete: Bool) {
        guard let completableItem = completableChecklistItems[itemId] else { return }

        let updatedItemCompletion = ItemCompletion(
            itemId: completableItem.itemCompletion.itemId,
            completed: isComplete,
            deleted: completableItem.itemCompletion.deleted
        )

        completableChecklistItems[itemId] = CompletableChecklistItem(
            checklistItem: completableItem.checklistItem,
            itemCompletion: updatedItemCompletion
        )
        
        if isComplete {
            setChecklistStatus()
        }
        
        Task {
            await upsertChecklist(newItemCompletions: [updatedItemCompletion])
        }
    }

    private func updateLocalItemFrequency(item: ChecklistItem) {
        dailyChecklistItems.removeValue(forKey: item.id)
        checklistItems.removeValue(forKey: item.id)

        switch item.frequency {
        case .daily:
            dailyChecklistItems[item.id] = item
        case .none:
            checklistItems[item.id] = item
        default:
            break
        }
    }
    
    @MainActor
    func refetchIfNeeded() async {
        if let refetchChecklistRawValue = UserDefaults.standard.string(forKey: "refetch-checklist"),
           let refetchChecklist = ChecklistViewSource(rawValue: refetchChecklistRawValue),
           refetchChecklist != source {
           await refreshChecklistItems()
            UserDefaults.standard.removeObject(forKey: "refetch-checklist")
        }
    }
}

struct CompletableChecklistItem {
    let checklistItem: ChecklistItem
    let itemCompletion: ItemCompletion
}

extension ChecklistItem: Identifiable, Hashable {
    public static func == (lhs: ChecklistItem, rhs: ChecklistItem) -> Bool {
        return lhs.id == rhs.id &&
        lhs.title == rhs.title &&
        lhs.owner == rhs.owner
    }
    
    public func hash(into hasher: inout Hasher) {
        hasher.combine(id)
        hasher.combine(title)
        hasher.combine(owner)
    }
}


enum ChecklistViewSource: String {
    case listView
    case dashboard
}
