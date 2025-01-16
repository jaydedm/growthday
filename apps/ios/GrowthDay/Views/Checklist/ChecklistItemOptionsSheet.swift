import SwiftUI

struct ChecklistItemOptionsSheet: View {
    
    @Binding var isPresented: Bool
    
    var isRecurringOptionVisible: Bool
    var frequency: ItemFrequency
    var onDelete: () -> Void
    var onStartRecurrence: () -> Void
    var onStopRecurrence: () -> Void
    
    
    var body: some View {
        VStack {
            if isRecurringOptionVisible {
                recurrenceButton
            }
            
            deleteButton
            
            Spacer()
            
            dismissButton
        }
    }
    
    @ViewBuilder
    private var recurrenceButton: some View {
        Button(action: handleRecurrence) {
            HStack {
                Image(systemName: frequency == .none ? "repeat" : "stop")
                    .foregroundColor(.primary)
                Text(frequency == .none ? "Repeat daily" : "Stop repeating")
                    .foregroundColor(.primary)
                Spacer()
            }
            .frame(maxWidth: .infinity)
            .typography(.button)
            .foregroundStyle(.textPrimary)
            .padding()
            .background(.neutral50)
            .cornerRadius(10)
        }
    }
    
    @ViewBuilder
    private var deleteButton: some View {
        Button(action: handleDelete) {
            HStack {
                Image(systemName: "trash")
                    .foregroundColor(.red)
                Text("Delete")
                    .foregroundColor(.red)
                Spacer()
            }
            .frame(maxWidth: .infinity)
            .typography(.button)
            .foregroundStyle(.textPrimary)
            .padding()
            .background(.neutral50)
            .cornerRadius(10)
        }
    }
    
    @ViewBuilder
    private var dismissButton: some View {
        Button(action: { isPresented = false }) {
            Text("Dismiss")
                .frame(maxWidth: .infinity)
                .typography(.button)
                .foregroundStyle(.textPrimary)
                .padding()
                .background(.neutral50)
                .cornerRadius(10)
        }

    }
    
    private func handleRecurrence() {
        if frequency == .none {
            onStartRecurrence()
        } else {
            onStopRecurrence()
        }
        isPresented = false
    }
    
    private func handleDelete() {
        onDelete()
        isPresented = false
    }
}
