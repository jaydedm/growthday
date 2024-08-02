import SwiftUI
import SwiftUIMasonry

struct JournalDetail: View {
    var viewModel: SearchJournalModel
    @Binding var journal: Journal
    
    @State private var isActionSheetPresented = false
    @State private var isActive = false
    @Environment(\.dismiss) var dismiss
    
    init(journal: Binding<Journal>, viewModel: SearchJournalModel) {
        self._journal = journal
        self.viewModel = viewModel
    }
    
    var body: some View {
        NavigationStack {
            ScrollView(showsIndicators: false) {
                NavigationLink {
                    JournalUpdate(journal: $journal, viewModel: viewModel)
                } label: {
                    VStack(alignment: .leading, spacing: 10) {
                        JournalTypeChip(journalType: journal.journalType)
                        JournalResponseListView(questions: journal.questions, responses: journal.responses?.compactMap { $0 } ?? [])
                        Spacer(minLength: 20)
                        JournalImageGalleryView(journal: $journal, enableFullScreen: true, showAddImage: true, viewModel: viewModel)
                        Spacer()
                    }
                    .frame(maxWidth:.infinity,alignment:.topLeading)
                }
                .buttonStyle(PlainButtonStyle())
            }
        }
        .actionSheet(isPresented: $isActionSheetPresented, content: actionSheetContent)
        .padding()
        .background(Color(UIColor.systemBackground))
        .cornerRadius(8)
        .padding(.vertical, 4)
        .toolbar {
            Toolbars.journalDetailToolbar(journal.formattedDate, isActionSheetPresented: $isActionSheetPresented, dismiss: dismiss)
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
    
    private func deleteJournal() {
        viewModel.delete(journal: journal)
        dismiss()
    }
}
