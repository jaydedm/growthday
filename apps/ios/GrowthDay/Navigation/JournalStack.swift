import SwiftUI
import SwiftData

struct JournalStack: View {
    var body: some View {
        NavigationStack {
            JournalScreen()
        }
        .modelContainer(for: [UnsavedJournal.self])
    }
}
