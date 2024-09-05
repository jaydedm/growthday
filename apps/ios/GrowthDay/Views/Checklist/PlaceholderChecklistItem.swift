import SwiftUI
import Foundation

struct PlaceholderCheckListItem: View {
    @Binding var isEditing: Bool
    @State private var taskText = ""
    @Environment(ChecklistViewModel.self) var checklistModel
    var removeFocus: () -> Void
    var setFocus: () -> Void

    var body: some View {
        HStack(spacing: 16) {
            checkbox
            taskContent
            Spacer()
            saveButton
        }
        .padding(.vertical, 2)
        .frame(minHeight: 30)
    }

    private var checkbox: some View {
        RoundedRectangle(cornerRadius: 6)
            .stroke(lineWidth: 2)
            .fill(.neutral200)
            .frame(width: 25, height: 25)
    }

    private var taskContent: some View {
        Group {
            TextField("New Task", text: $taskText)
                .foregroundColor(.primary)
        }
        .onTapGesture(perform: { setFocus() })
    }

    private var saveButton: some View {
        Group {
            if isEditing {
                Button("Save", action: saveTask)
                    .foregroundColor(.blue)
                    .disabled(taskText.isEmpty)
            }
        }
    }

    private func saveTask() {
        guard !taskText.isEmpty else { return }
        removeFocus()
        let newTaskName = taskText
        taskText = ""
        checklistModel.add(taskName: newTaskName)
    }
}
