import SwiftUI
import SwipeActions

struct ChecklistItemView: View {
    var item: CompletableChecklistItem
    var removeFocus: () -> Void
    var setFocus: () -> Void
    @Binding var isEditing: Bool
    var isMiniView: Bool
    
    @State private var title = ""
    @State private var complete = false
    @State var isPresentingDeleteDialog = false
    @State var isPresentingEditDialog = false
    @Environment(ChecklistViewModel.self) private var checklistModel
    @Environment(ChecklistSnackbarModel.self) private var snackbarModel
    @Environment(GrowthLoop.self) private var growthLoop
    @FocusState private var isfieldFocused: Bool
    @State var isOptionsModalPresented = false
    
    var body: some View {
        if isMiniView {
            SwipeView {
                ItemContentView
            } trailingActions : { context in
                trailingActionsContent(context: context)
            }
            .swipeActionWidth(56)
            .swipeActionCornerRadius(0)
            .swipeSpacing(0)
            .swipeActionsMaskCornerRadius(0)
            
        }else{
            ItemContentView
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
            
        }
    }
    
    
    @ViewBuilder
    private var ItemContentView: some View {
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
            Button {
                isOptionsModalPresented.toggle()
            } label: {
                Image(systemName: "ellipsis")
                    .foregroundStyle(.textPrimary)
            }
        }
        .sheet(isPresented: $isOptionsModalPresented) {
            ChecklistItemOptionsSheet(
                isPresented: $isOptionsModalPresented,
                isRecurringOptionVisible: canEditRecurringTask && item.checklistItem.endDate == nil,
                frequency: item.checklistItem.frequency,
                onDelete: onDelete,
                onStartRecurrence: onStartRecurrence,
                onStopRecurrence: onStopRecurrence
            )
            .padding()
            .presentationDetents([.fraction(0.3)])
            .presentationDragIndicator(.visible)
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
            onDelete()
        } label: {
            Label("Delete", systemImage: "trash")
        }
        .tint(.red)
    }
    
    
    @ViewBuilder
    private var SetTaskRecurrenceButton: some View {
        Button() {
            onStartRecurrence()
        } label: {
            Label("Repeat Daily", systemImage: "repeat")
        }
    }
    
    @ViewBuilder
    private var RemoveTaskRecurrenceButton: some View {
        Button() {
           onStopRecurrence()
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
            .contentShape(Rectangle())
            .onTapGesture {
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
            }
    }
    
    @ViewBuilder
    private func trailingActionsContent(context: SwipeContext) -> some View {
        Group {
            SwipeAction(systemImage: "trash", backgroundColor: .red){
                onDelete()
                context.state.wrappedValue = .closed
            }
            .foregroundColor(.white)
            
            if canEditRecurringTask && item.checklistItem.endDate == nil {
                if item.checklistItem.frequency == .none {
                    SwipeAction(systemImage: "repeat", backgroundColor: .gray){
                        onStartRecurrence()
                        context.state.wrappedValue = .closed
                    }
                    .foregroundColor(.white)
                }
                if item.checklistItem.frequency == .daily {
                    SwipeAction(systemImage: "stop", backgroundColor: .gray){
                        onStopRecurrence()
                        context.state.wrappedValue = .closed
                    }
                    .foregroundColor(.white)
                }
            }
            
        }.onChange(of: isfieldFocused){
            if isfieldFocused {
                context.state.wrappedValue = .closed
            }
        }
    }
    
    
    private var canEditRecurringTask: Bool {
        return Calendar.current.isDate(checklistModel.selectedDate, inSameDayAs: Date())
    }
    
    private func onDelete() {
        if item.checklistItem.frequency != .none && canEditRecurringTask && item.checklistItem.endDate == nil {
            isPresentingDeleteDialog.toggle()
        } else {
            checklistModel.delete(itemId: item.checklistItem.id)
        }
    }
    
    private func onStartRecurrence() {
        snackbarModel.title = "Task set to recur daily"
        checklistModel.setItemRecurrence(
            itemId: item.checklistItem.id,
            frequency: .daily
        )
    }
    
    private func onStopRecurrence() {
        snackbarModel.title = "Cancelled daily recurrence"
        checklistModel.removeItemRecurrence(itemId: item.checklistItem.id)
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
