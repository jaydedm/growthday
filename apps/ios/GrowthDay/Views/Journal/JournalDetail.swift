import SwiftUI
import SwiftUIMasonry

struct JournalDetail: View {
    @Binding var journal: Journal
    var viewModel: SearchJournalModel
    @State private var showActionSheet = false
    @Environment(\.dismiss) var dismiss
    @State private var isActive = false

    init(journal: Binding<Journal>, viewModel: SearchJournalModel) {
        self._journal = journal
        self.viewModel = viewModel
    }

    var body: some View {
        NavigationStack{
        ScrollView(showsIndicators: false) {
            ZStack {
                NavigationLink(destination: JournalUpdate(journal: $journal, viewModel: viewModel), isActive: $isActive) {
                    EmptyView()
                }
                .opacity(0)
            }
            VStack(alignment: .leading, spacing: 10) {
                JournalTypeChip(journalType: journal.journalType)
                JournalResponseListView(questions: journal.questions, responses: journal.responses?.compactMap { $0 } ?? [])
                Spacer(minLength: 20)
                JournalImageGalleryView(journal: $journal, enableFullScreen: true, showAddImage: true, viewModel: viewModel)
                Spacer()
            }
            .frame(maxWidth:.infinity,alignment:.topLeading)

        }}
        .navigationBarItems(trailing: navigationBarTrailingItems)
        .actionSheet(isPresented: $showActionSheet, content: actionSheetContent)
        .padding()
        .background(Color(UIColor.systemBackground))
        .cornerRadius(8)
        .padding(.vertical, 4)
        .navigationTitle(journal.formattedDate)
    }

    @ViewBuilder
    private var navigationBarTrailingItems: some View {
        HStack {
            JournalShareButton()
            Button(action: { showActionSheet = true }) {
                Image(systemName: "ellipsis").foregroundColor(.textPrimary)
            }
        }
    }

    private func actionSheetContent() -> ActionSheet {
        ActionSheet(
            title: Text("Journal"),
            buttons: [
                .default(Text("Edit"), action: { isActive = true }),
                .destructive(Text("Delete"), action: deleteJournal),
                .cancel()
            ]
        )
    }

    private func updateJournal() {
        viewModel.update(journal: journal)
        dismissKeyboard()
    }

    private func deleteJournal() {
        viewModel.delete(journal: journal)
        dismiss()
    }
}
