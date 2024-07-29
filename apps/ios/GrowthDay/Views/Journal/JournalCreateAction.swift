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
                if model.imageInputs.count < 10{
                    ImagePicker(
                        onChange: { inputs in
                            model.imageInputs.append(contentsOf: inputs)
                            saveToLocalStorage()
                        },
                        featureName: "journal",
                        access: .private,
                        onProcessingStateChange: { isProcessing in
                            model.isImageProcessing = isProcessing
                        },
                        maxSelectionCount: 10 - model.imageInputs.count
                    )
                }
                Spacer()
                Button(action: {
                    if model.currentQuestionIndex < model.questions.count - 1 {
                        model.currentQuestionIndex += 1
                    } else {
                        model.saveJournal(viewModel: viewModel)
                        dismiss()
                    }
                }) {
                    Text(model.currentQuestionIndex < model.questions.count - 1 ? "Next" : "Submit")
                }
                .padding(.horizontal, 8)
                .padding(.vertical, 2)
                .cornerRadius(8)
                .disabled(model.isImageProcessing || (model.currentQuestionIndex < model.questions.count - 1 ? false : model.isSaveDisabled))
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 8)
            .cornerRadius(8)
        }
    }
}
