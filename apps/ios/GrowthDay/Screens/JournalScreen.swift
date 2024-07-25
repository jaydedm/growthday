import SwiftUI
import Combine
import Amplify

struct JournalScreen: View {
    @State private var viewModel = SearchJournalModel()
    var body: some View {
        VStack {
            JournalTopBar()
            JournalList()
        }
        .task {
            viewModel.search()
        }
        .background(.neutral50)
        .environment(viewModel)
        
    }
}


struct JournalTopBar: View {


    var body: some View {  HStack {
        Text("Journal")
            .typography(.heading3)
        Spacer()
        JournalShareButton()

        JournalPrivacyButton()
    }
    .padding()
    }
}

struct JournalPrivacyButton: View {
    @State private var isPrivacyModalPresented = false

    var body: some View {  HStack {
    
        Button(action: {
            isPrivacyModalPresented.toggle()
        }) {
            Image(systemName: "checkmark.shield.fill")
                .imageScale(.large)
        }.sheet(isPresented: $isPrivacyModalPresented) {
            JournalPrivacyModal().presentationDetents([.medium])
                .presentationDragIndicator(.visible)
        }
    }
    }
}

struct JournalShareButton: View {
    var body: some View {
        ShareLink(item: URL(string: journalShareUrl)!, preview: SharePreview("Journal", image: SwiftUI.Image("GrowthDayOrangLogo"))) {
            ShareIcon()
                .stroke(.gray)
                .frame(width: 24, height: 24)
        }
    }
}
