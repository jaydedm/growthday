import SwiftUI

struct JournalCreateAction: View {
    @Binding var model: CreateJournalModel
    var viewModel: SearchJournalModel
    var saveToLocalStorage: () -> Void
    @Environment(\.dismiss) var dismiss

    var body: some View {
        VStack {
            Spacer()
            HStack {

                Spacer()
                Button(action: {
                    if model.currentQuestionIndex < model.questions.count - 1 {
                        model.currentQuestionIndex += 1
                    } else {
                        model.saveJournal(viewModel: viewModel)
                        dismiss()
                    }
                }) {
                    Text(model.currentQuestionIndex < model.questions.count - 1 ? "Next" : "Save")
                }
                .padding(.horizontal, 8)
                .padding(.vertical, 2)
                .cornerRadius(8)
                .disabled( (model.currentQuestionIndex < model.questions.count - 1 ? false : model.isSaveDisabled))
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 8)
            .cornerRadius(8)
        }
    }
}
