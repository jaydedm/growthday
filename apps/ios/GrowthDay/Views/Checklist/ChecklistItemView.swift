import SwiftUI
import Foundation

struct ChecklistItemView: View {
    var item: CompletableChecklistItem
    var removeFocus: () -> Void
    var setFocus: () -> Void
    @Binding var isEditing: Bool
    @State private var title = ""
    @State private var complete = false
    @State var isPresentingDeleteDialog = false
    @State var isPresentingEditDialog = false
    @Environment(ChecklistViewModel.self) private var checklistModel
    @Environment(ChecklistSnackbarModel.self) private var snackbarModel
    @Environment(GrowthLoop.self) private var growthLoop
    @FocusState private var isfieldFocused: Bool

    var body: some View {
        HStack {
            HStack(alignment: .top, spacing: 16) {
                Checkbox
                TaskTitle
            }
            Spacer()
            if item.checklistItem.frequency != .none && canEditRecurringTask {
                Image(systemName: "repeat")
            }
            if isEditing {
                SaveTaskTitleButton
            }
        }
        .swipeActions(edge: .trailing, allowsFullSwipe: false) {
            DeleteTaskButton
            if canEditRecurringTask && item.checklistItem.endDate == nil {
                if item.checklistItem.frequency == .none {
                    SetTaskRecurrenceButton
                }
                if item.checklistItem.frequency == .daily {
                    RemoveTaskRecurrenceButton
                }
            }
        }
        .onAppear {
            self.complete = self.item.itemCompletion.completed ?? false
            self.title = self.item.checklistItem.title
        }
        .confirmationDialog(
            Text("Delete Recurring Task"),
            isPresented: $isPresentingDeleteDialog
        ) {
            DeleteTaskConfirmationDialog
        } message: {
            Text("Do you want to delete this task for today only, or today and all future days?")
        }
        .confirmationDialog(
            Text("Edit Recurring Task"),
            isPresented: $isPresentingEditDialog
        ) {
            EditTaskDialog
        } message: {
            Text("Do you want to save this updated task for today only, or today and all future days?")
        }
    }
    
    @ViewBuilder
    private var DeleteTaskConfirmationDialog: some View {
        Button(role: .destructive) {
            checklistModel.delete(itemId: item.checklistItem.id)
        } label: {
            Text("Delete for Today")
        }
        Button(role: .destructive) {
            checklistModel.delete(
                itemId: item.checklistItem.id,
                includeAllFutureInstances: true
            )
        } label: {
            Text("Delete for Today and all future days")
        }
        Button("Cancel", role: .cancel) {
            isPresentingDeleteDialog.toggle()
        }
    }
    
    @ViewBuilder
    private var DeleteTaskButton: some View {
        Button() {
            if item.checklistItem.frequency != .none && canEditRecurringTask && item.checklistItem.endDate == nil {
                isPresentingDeleteDialog.toggle()
            } else {
                checklistModel.delete(itemId: item.checklistItem.id)
            }
        } label: {
            Label("Delete", systemImage: "trash")
        }
        .tint(.red)
    }
    
    @ViewBuilder
    private var SetTaskRecurrenceButton: some View {
        Button() {
            snackbarModel.title = "Task set to recur daily"
            checklistModel.setItemRecurrence(
                itemId: item.checklistItem.id,
                frequency: .daily
            )
        } label: {
            Label("Repeat Daily", systemImage: "repeat")
        }
    }
    
    @ViewBuilder
    private var RemoveTaskRecurrenceButton: some View {
        Button() {
            snackbarModel.title = "Cancelled daily recurrence"
            checklistModel.removeItemRecurrence(itemId: item.checklistItem.id)
        } label: {
            Label("Stop repeating", systemImage: "stop")
        }
    }
    
    @ViewBuilder
    private var EditTaskDialog: some View {
        Button() {
            snackbarModel.title = "Task saved"
            checklistModel.changeTaskTitle(
                itemId:item.checklistItem.id,
                newTitle: title
            )
        } label: {
            Text("Save for Today only")
        }
        Button() {
            snackbarModel.title = "Recurring task saved"
            checklistModel.changeTaskTitle(
                itemId:item.checklistItem.id,
                newTitle: title,
                includeAllFutureInstances: true
            )
        } label: {
            Text("Save for Today and all future days")
        }
        Button("Cancel", role: .cancel) {
            isPresentingEditDialog.toggle()
        }
    }
    
    @ViewBuilder
    private var TaskTitle: some View {
        TextField(item.checklistItem.title, text: $title, axis: .vertical)
        .onTapGesture {
            setFocus()
            growthLoop.trackTaskProgress(.checklist, status: .taskStart)
        }
        .foregroundColor(.textPrimary)
        .onChange(of: title) {
            title = String(title.prefix(checklistModel.checklistItemTitleCharLimit))
        }
        .focused($isfieldFocused)
        .toolbar {
            ToolbarItemGroup(placement: .keyboard) {
                if $isfieldFocused.wrappedValue {
                    Spacer()
                    Button {
                        onSave()
                    } label: {
                        Text("Done")
                    }
                }
            }
        }
    }
    
    @ViewBuilder
    private var SaveTaskTitleButton: some View {
        Button("Save", action: onSave)
        .foregroundColor(.blue)
        .disabled(title.isEmpty)
    }
    
    @ViewBuilder
    private var Checkbox: some View {
        Button {
            complete.toggle()
            checklistModel.setItemCompleted(
                itemId: item.checklistItem.id,
                isComplete: complete
            )
            if complete {
                growthLoop.complete(.checklist)
                if !checklistModel.isCelebrationPresented {
                    snackbarModel.title = "Awesome effort! Task completed!"
                }
            }
        } label: {
            RoundedRectangle(cornerRadius: 6)
                .fill(complete ? .blue : Color.clear)
                .stroke(complete ? .clear : .textPrimary, lineWidth: 1)
                .frame(width: 24, height: 24)
                .foregroundColor(.textPrimary)
                .overlay {            
                    if complete {
                        Image(systemName: "checkmark")
                            .resizable()
                            .frame(width: 15, height: 15)
                            .foregroundColor(.white)
                    }
                }

        }
    }
    
    private var canEditRecurringTask: Bool {
        return Calendar.current.isDate(checklistModel.selectedDate, inSameDayAs: Date())
    }
    
    private func onSave() {
        removeFocus()
        if item.checklistItem.frequency != .none && canEditRecurringTask && item.checklistItem.endDate == nil {
            isPresentingEditDialog.toggle()
        } else {
            snackbarModel.title = "Task saved"
            checklistModel.changeTaskTitle(
                itemId: item.checklistItem.id,
                newTitle: title
            )
        }
    }
}
