import SwiftUI
import Amplify

struct JournalScreen: View {
    @State private var viewModel = ListJournalModel()
    @State private var isPrivacyModalPresented = false

    var body: some View {
        JournalList()
            .onFirstAppear{
                viewModel.search()
            }
            .environment(viewModel)
            .toolbar { Toolbars.journalToolBar(isPrivacyModalPresented: $isPrivacyModalPresented) }
    }
}
