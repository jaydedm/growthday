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
            .onAppear{
                guard let refetchJournal = UserDefaults.standard.bool(forKey: "refetch-journal") as? Bool else {
                    return
                }
                if refetchJournal {
                    viewModel.search()
                    UserDefaults.standard.removeObject(forKey: "refetch-journal")
                }
            }
            .environment(viewModel)
            .toolbar { Toolbars.journalToolBar(isPrivacyModalPresented: $isPrivacyModalPresented) }
    }
}
