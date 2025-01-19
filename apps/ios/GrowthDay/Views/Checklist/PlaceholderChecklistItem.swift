import SwiftUI
import Amplify
import Foundation

struct PlaceholderCheckListItem: View {
    var placeholderItem: ChecklistItem
    @Binding var isEditing: Bool
    @State private var title = ""
    @Environment(ChecklistViewModel.self) var checklistModel
    @Environment(GrowthLoop.self) private var growthLoop
    var removeFocus: () -> Void
    var setFocus: () -> Void
    @FocusState private var isfieldFocused: Bool
    
    var body: some View {
        HStack {
            Checkbox
                .padding(.trailing, 8)
            PlacholderTitle
            
            Spacer()
        }
        .locked(for: .checklist)
        .padding(.vertical, 2)
        .frame(minHeight: 30)
        .onChange(of: $isEditing.wrappedValue) {
            if (!isEditing && !title.isEmpty) {
                saveTask()
            }
        }
    }
    
    @ViewBuilder
    private var Checkbox: some View {
        RoundedRectangle(cornerRadius: 6)
            .stroke(lineWidth: 2)
            .fill(.neutral200)
            .frame(width: 24, height: 24)
    }
    
    private var PlacholderTitle: some View {
        TextField("Add a task", text: $title, axis: .vertical)
            .multilineTextAlignment(.leading)
            .foregroundColor(.primary)
            .onChange(of: title) {
                title = String(title.prefix(checklistModel.checklistItemTitleCharLimit))
            }
            .focused($isfieldFocused)
            .toolbar {
                ToolbarItemGroup(placement: .keyboard) {
                    if $isfieldFocused.wrappedValue {
                        Spacer()
                        Button {
                            $isfieldFocused.wrappedValue = false
                        } label: {
                            Text("Done")
                        }
                    }
                }
            }
            .onTapGesture(perform: {
                setFocus()
                growthLoop.trackTaskProgress(.checklist, status: .taskStart)
            })
    }
    
    private func saveTask() {
        var checklistItem = placeholderItem
        checklistItem.title = title
        checklistItem.createdAt = Temporal.DateTime.now()
        title = ""
        checklistModel.add(placeholder: checklistItem)
    }
}
