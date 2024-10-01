import SwiftUI
import Foundation

struct ChecklistContent: View {
    @Environment(ChecklistViewModel.self) private var checklistModel
    @Environment(CalendarViewModel.self) private var calendarModel
    @FocusState private var focusedChecklistItem: String?
    @State private var newItemIndex: Int?
    @State private var scrollTarget: ChecklistItem?
    
    var body: some View {
        VStack(spacing: 0) {
            if checklistModel.isLoading {
                ProgressView().frame(maxHeight: .infinity)
            } else {
                ScrollViewReader { proxy in
                    // TODO: Later, can we remove PlaceholderItems, add placeholder flag to CompletableItemStruct, switch on that flag
                    List {
                        ChecklistItems
                        PlaceholderItems
                    }
                    .scrollIndicators(.hidden)
                    .refreshable {
                        Task {
                            await checklistModel.refreshChecklistItems()                            
                        }
                    }
                    .onChange(of: scrollTarget) {
                        if let target = scrollTarget {
                            withAnimation {
                                proxy.scrollTo(target, anchor: .bottom)
                            }
                        }
                    }
                    .listStyle(PlainListStyle())
                }
                AddNewItemButton
            }
        }
        .onChange(of: calendarModel.selectedDate) {
            checklistModel.onSelectedDateChange(newDate: calendarModel.selectedDate)
        }
        .onChange(of: checklistModel.sortedCompletableItems.count) {
            checklistModel.preparePlaceholderItems()
        }
    }
    
    @ViewBuilder
    private var ChecklistItems: some View {
        ForEach(checklistModel.sortedCompletableItems, id: \.checklistItem.id) { item in
            ChecklistItemView(
                item: item,
                removeFocus: removeFocus,
                setFocus: {
                    newItemIndex = nil
                    focusedChecklistItem = item.checklistItem.id
                },
                isEditing: .constant(focusedChecklistItem == item.checklistItem.id)
            )
                .focused($focusedChecklistItem, equals: item.checklistItem.id)
                .id(item.checklistItem.id)
                .listRowSeparator(.hidden)
        }
    }

    @ViewBuilder
    private var PlaceholderItems: some View {
        ForEach(checklistModel.placeholderItems, id: \.self) { item in
            PlaceholderCheckListItem(
                placeholderItem: item,
                isEditing: .constant(focusedChecklistItem == item.id),
                removeFocus: removeFocus,
                setFocus: {
                    focusedChecklistItem = item.id;
                }
            )
            .focused($focusedChecklistItem, equals: item.id)
            .listRowSeparator(.hidden)

        }
    }
    
    @ViewBuilder
    private var AddNewItemButton: some View {
        Button(action: {
            addPlaceholderItem()
        }) {
            Label("Add New", systemImage: "plus").foregroundColor(.blue)
        }
        .buttonStyle(.inline)
        .locked(for: .checklist)
        .padding(.horizontal)
        .padding(.vertical, 20)
        .frame(maxWidth: .infinity, alignment: .leading)
    }
    
    private func removeFocus() {
        focusedChecklistItem = nil
        newItemIndex = nil
    }
    
    private func addPlaceholderItem() {
        let newPlaceholder = checklistModel.addPlaceholderItem()
        focusedChecklistItem = newPlaceholder.id
        scrollTarget = newPlaceholder
    }
}
