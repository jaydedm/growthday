import SwiftUI
import Foundation

struct ChecklistContent: View {
    @Environment(ChecklistViewModel.self) private var checklistModel
    @Environment(CalendarViewModel.self) private var calendarModel
    @FocusState private var focusedPlaceholderItem: Int?
    @FocusState private var focusedChecklistItem: String?
    @State private var newItemIndex: Int?
    @State private var scrollTarget: Int?
    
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
        .padding()
        .onChange(of: calendarModel.selectedDate) {
            checklistModel.selectedDate = calendarModel.selectedDate
            Task {
                checklistModel.isLoading = true
                await checklistModel.buildChecklistForDate()
                checklistModel.isLoading = false
            }
        }
    }
    
    @ViewBuilder
    private var ChecklistItems: some View {
        ForEach(checklistModel.sortedCompletableItems, id: \.checklistItem.id) { item in
            ChecklistItemView(
                item: item,
                removeFocus: { focusedChecklistItem = nil },
                setFocus: { focusedChecklistItem = item.checklistItem.id },
                isEditing: .constant(focusedChecklistItem == item.checklistItem.id)
            )
                .focused($focusedChecklistItem, equals: item.checklistItem.id)
                .id(item.checklistItem.id)
        }
    }
    
    @ViewBuilder
    private var PlaceholderItems: some View {
        ForEach(0..<checklistModel.placeholderItemCount, id: \.self) { index in
            PlaceholderCheckListItem(
                isEditing: .constant(newItemIndex == index),
                removeFocus: {
                    newItemIndex = nil;
                    focusedPlaceholderItem = nil;
                },
                setFocus: {
                    newItemIndex = index;
                    focusedPlaceholderItem = index;
                }
            )
            .focused($focusedPlaceholderItem, equals: index)
            .id(index + (checklistModel.sortedCompletableItems.count))
        }
    }
    
    @ViewBuilder
    private var AddNewItemButton: some View {
        Button(action: { addPlaceholderItem() }) {
            Label("Add New", systemImage: "plus").foregroundColor(.blue)
        }
        .buttonStyle(.inline)
        .padding(.horizontal)
        .padding(.vertical, 20)
        .frame(maxWidth: .infinity, alignment: .leading)
    }
    
    private func addPlaceholderItem() {
        checklistModel.newItemCount += 1
        newItemIndex = checklistModel.placeholderItemCount - 1
        focusedPlaceholderItem = newItemIndex
        scrollTarget = newItemIndex! + checklistModel.sortedCompletableItems.count
    }
}
