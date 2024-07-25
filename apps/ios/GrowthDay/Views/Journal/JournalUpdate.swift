import SwiftUI
import Amplify

struct JournalUpdate: View {
    var viewModel: SearchJournalModel
    @Binding var journal: Journal

    @State private var editedResponses: [String]
    @State private var currentQuestionIndex = 0
    @State var isImageProcessing: Bool = false
    @Environment(\.dismiss) var dismiss

    init(journal: Binding<Journal>, viewModel: SearchJournalModel) {
        self._journal = journal
        self.viewModel = viewModel

        let responses = journal.wrappedValue.responses?.map { $0 ?? "" } ?? []
        self._editedResponses = State(initialValue: responses)
    }

    private var isSaveDisabled: Bool {
        return editedResponses.allSatisfy { $0.isEmpty }
    }

    private var hasChanges: Bool {
           return journal.responses?.map { $0 ?? "" } != editedResponses
    }

    var body: some View {
        ZStack(alignment: .leading) {
            if !journal.questions.isEmpty {


                JournalInput(
                    questions: journal.questions,
                    autoFocus: false,
                    responses: $editedResponses,
                    currentQuestionIndex: $currentQuestionIndex ,
                    saveToLocalStorage: {}
                )

                actionButtonsView
            }
            Spacer()
        }
        .background(Color(UIColor.systemBackground))
        .padding(.vertical, 8)
        .padding(.horizontal, 16)
        .navigationBarItems(trailing: navigationBarItems)
    }




    @ViewBuilder
    private var actionButtonsView: some View {
        VStack {
            Spacer()
            HStack {

                Spacer()
                Button(action: {
                    if currentQuestionIndex < journal.questions.count - 1 {
                        currentQuestionIndex += 1
                    } else {
                        updateJournal()
                    }
                }) {
                    Text(currentQuestionIndex < journal.questions.count - 1 ? "Next" : "Update")
                }
                .padding(.horizontal, 8)
                .padding(.vertical, 2)
                .cornerRadius(8)
                .disabled(isImageProcessing || (currentQuestionIndex < journal.questions.count - 1 ? false : isSaveDisabled && hasChanges))
            }
            .padding(.vertical, 8)
            .cornerRadius(8)
        }
    }

    @ViewBuilder
    private var navigationBarItems: some View {
        HStack {
            JournalShareButton()
            JournalPrivacyButton()
        }
    }

    private func updateJournal() {
        journal.responses = editedResponses
        viewModel.update(journal: journal)
        dismiss()
    }
}
