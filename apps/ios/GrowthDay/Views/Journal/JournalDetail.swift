import SwiftUI
import SwiftData

struct JournalDetail: View {
    var viewModel: ListJournalModel
    @Binding var journal: Journal

    @State private var isActionSheetPresented = false
    @State private var isActive = false
    @Environment(\.dismiss) var dismiss
    @Environment(\.modelContext) private var modelContext
    @State private var isDraft = false

    private let localStorageKey: String

    init(journal: Binding<Journal>, viewModel: ListJournalModel) {
        self._journal = journal
        self.viewModel = viewModel
        self.localStorageKey = "journal-\(journal.wrappedValue.id)"
    }

    var body: some View {
        ScrollView(showsIndicators: false) {
            VStack(alignment: .leading, spacing: 10) {
                HStack {
                  JournalPromptButton(journalType: journal.journalType, backgroundColor: .neutral50, isSelected: false, action: { _ in })
                    Spacer()
                    if isDraft {
                        HStack {
                            Image(systemName: "pencil")
                                .resizable()
                                .frame(width: 14, height: 14)
                            Text("Draft")
                                .typography(.bodySmall)
                        }
                        .onTapGesture {
                            isActive = true
                        }
                    }
                }
                JournalResponseListView(questions: journal.questions, responses: journal.responses?.compactMap { $0 } ?? [], hideEmpty: true, onResponseTap: {
                    isActive = true
                })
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
        .onAppear {
            checkForDraft()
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

    private func checkForDraft() {
        let request = FetchDescriptor<UnsavedJournal>(
            predicate: #Predicate { $0.id == localStorageKey }
        )

        do {
            if let savedJournal = try modelContext.fetch(request).first {
                let journalResponses = journal.responses ?? []
                let hasChanges = !zip(journalResponses, savedJournal.responses).allSatisfy { ($0 ?? "") == $1 }

                if hasChanges {
                    isDraft = true
                } else {
                    isDraft = false
                    modelContext.delete(savedJournal)
                    try modelContext.save()
                }
            } else {
                isDraft = false
            }
        } catch {
            print("Failed to check draft status: \(error)")
        }
    }
}
