import SwiftUI
import Amplify

struct JournalScreen: View {
    @State private var viewModel = SearchJournalModel()
    @State private var isPrivacyModalPresented = false
    
    var body: some View {
        JournalList()
            .environment(viewModel)
            .toolbar { Toolbars.journalToolBar(isPrivacyModalPresented: $isPrivacyModalPresented) }
    }
}
