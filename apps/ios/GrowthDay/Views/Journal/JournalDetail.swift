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
        ScrollView(showsIndicators: false) {
            VStack(alignment: .leading, spacing: 10) {
                JournalTypeChip(journalType: journal.journalType)
                JournalResponseListView(questions: journal.questions, responses: journal.responses?.compactMap { $0 } ?? [], hideEmpty: true)
                Spacer(minLength: 20)
                JournalImageGalleryView(journal: $journal, enableFullScreen: true, showAddImage: true, viewModel: viewModel)
                Spacer()
            }
            .frame(maxWidth: .infinity, alignment: .topLeading)
            .padding()
            .background(Color(UIColor.systemBackground))
            .cornerRadius(8)
            .padding(.vertical, 4)
            
        }
        .actionSheet(isPresented: $isActionSheetPresented, content: actionSheetContent)
        .toolbar {
            Toolbars.journalDetailToolbar(journal.formattedDate, isActionSheetPresented: $isActionSheetPresented, dismiss: dismiss)
        }
        .navigationDestination(isPresented: $isActive) {
            JournalUpdate(journal: $journal, viewModel: viewModel)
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
