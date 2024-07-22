import SwiftUI
import Amplify

struct JournalCreate: View {
    @State var selectedJournalType: any FilterItem = JournalType.custom
    @State var journalTypes: [any FilterItem] = JournalType.allCases
    
    var body: some View {
        VStack {
            // Top bar with Journal Type buttons
            FilterBar(selectedItem: $selectedJournalType, filterItems: journalTypes)
        }
        .background(Color(UIColor.systemBackground))
    }

}

