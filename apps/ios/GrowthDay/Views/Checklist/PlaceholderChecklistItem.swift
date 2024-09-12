import SwiftUI
import Foundation

struct PlaceholderCheckListItem: View {
    @Binding var isEditing: Bool
    @State private var title = ""
    @Environment(ChecklistViewModel.self) var checklistModel
    var removeFocus: () -> Void
    var setFocus: () -> Void

    var body: some View {
        HStack(spacing: 16) {
            Checkbox
            PlacholderTitle
            Spacer()
            SaveButton
        }
        .padding(.vertical, 2)
        .frame(minHeight: 30)
    }

    @ViewBuilder
    private var Checkbox: some View {
        RoundedRectangle(cornerRadius: 6)
            .stroke(lineWidth: 2)
            .fill(.neutral200)
            .frame(width: 25, height: 25)
    }

    @ViewBuilder
    private var PlacholderTitle: some View {
        Group {
            TextField("New Task", text: $title, axis: .vertical)
                .foregroundColor(.primary)
                .onChange(of: title) {
                    title = String(title.prefix(checklistModel.checklistItemTitleCharLimit))
                }
        }
        .onTapGesture(perform: { setFocus() })
    }

    @ViewBuilder
    private var SaveButton: some View {
        Group {
            if isEditing {
                Button("Save", action: saveTask)
                    .foregroundColor(.blue)
                    .disabled(title.isEmpty)
            }
        }
    }

    private func saveTask() {
        guard !title.isEmpty else { return }
        removeFocus()
        let newTaskName = title
        title = ""
        checklistModel.add(taskName: newTaskName)
    }
}
