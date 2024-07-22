import SwiftUI
import Combine
import Amplify

struct JournalScreen: View {
    @State private var isPrivacyModalPresented = false
    @State private var viewModel = SearchJournalModel()

    var body: some View {
        VStack {
            JournalTopBar(showPrivacyModal: $isPrivacyModalPresented)
            ScrollView {
                JournalCreate()
                JournalList()
            }
        }.refreshable {
            viewModel.search()
        }
        .background(.neutral50)
        .environment(viewModel)
        .sheet(isPresented: $isPrivacyModalPresented) {
            JournalPrivacyModal().presentationDetents([.medium])
                .presentationDragIndicator(.visible)
        }
    }
}


struct JournalTopBar: View {
    private let shareUrlString = "https://app.growthday.com/journal"
    @Binding var showPrivacyModal: Bool


    var body: some View {  HStack {
        Text("Journal")
            .typography(.heading3)
        Spacer()
        ShareLink(item: URL(string: shareUrlString)!, preview: SharePreview("Journal", image: SwiftUI.Image("GrowthDayOrangLogo"))) {
            ShareIcon()
                .stroke(.textSecondary)
                .frame(width: 24, height: 24)
        }

        Button(action: {
            showPrivacyModal.toggle()
        }) {
            Image(systemName: "checkmark.shield.fill")
                .imageScale(.large)
        }
    }
    .padding()
    }
}
