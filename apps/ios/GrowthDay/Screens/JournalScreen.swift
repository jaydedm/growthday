import SwiftUI
import Amplify

struct JournalScreen: View {
    @State private var viewModel = ListJournalModel(source: .listView)
    @State private var isPrivacyModalPresented = false

    var body: some View {
        JournalList()
            .onFirstAppear {
                Task {
                    await viewModel.search()
                }
            }
            .task {
                await viewModel.refetchIfNeeded()
            }
            .environment(viewModel)
            .toolbar { Toolbars.journalToolBar(isPrivacyModalPresented: $isPrivacyModalPresented) }
            .track("Journal")
    }
}
