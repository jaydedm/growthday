import SwiftUI
import Foundation

struct ChecklistContent: View {
    var isMiniView: Bool
    @Environment(ChecklistViewModel.self) private var checklistModel
    @Environment(CalendarViewModel.self) private var calendarModel
    @Environment(GrowthLoop.self) private var growthLoop
    @FocusState private var focusedChecklistItem: String?
    @State private var newItemIndex: Int?
    @State private var scrollTarget: ChecklistItem?
    
    var body: some View {
        VStack(spacing: 0) {
            if checklistModel.isLoading {
                if isMiniView{
                    ProgressView()
                } else {
                    ProgressView().frame(maxHeight: .infinity)
                }
            } else if isMiniView {
                ChecklistItems
                PlaceholderItems
                
                Spacer(minLength: 24)
                
                AddNewItemButton
            } else {
                ScrollViewReader { proxy in
                    // TODO: Later, can we remove PlaceholderItems, add placeholder flag to CompletableItemStruct, switch on that flag
                    List {
                        ChecklistItems
                        PlaceholderItems
                        AddNewItemButton
                            .listRowSeparator(.hidden)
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
                isEditing: .constant(focusedChecklistItem == item.checklistItem.id),
                isMiniView: isMiniView
            )
                .focused($focusedChecklistItem, equals: item.checklistItem.id)
                .id(item.checklistItem.id)
                .listRowSeparator(.hidden)
                .frame(minHeight: 20)
                .padding(.bottom, 8)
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
                    focusedChecklistItem = item.id
                }
            )
            .focused($focusedChecklistItem, equals: item.id)
            .listRowSeparator(.hidden)
            .frame(minHeight: 20)
            .padding(.bottom, 8)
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
        .frame(maxWidth: .infinity, alignment: .leading)
    }
    
    private func removeFocus() {
        focusedChecklistItem = nil
        newItemIndex = nil
    }
    
    private func addPlaceholderItem() {
        let newPlaceholder = checklistModel.addPlaceholderItem()
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) {
            focusedChecklistItem = newPlaceholder.id
            scrollTarget = newPlaceholder
        }
    }
}
