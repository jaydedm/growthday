import SwiftUI

struct JournalCreateAction: View {
    @Binding var model: CreateJournalModel
    var viewModel: ListJournalModel
    var saveToLocalStorage: (() -> Void)?
    @Environment(\.dismiss) var dismiss
    var onCreate: (() -> Void)? = nil

    private var isDisabled: Bool {
        return  model.isImageProcessing || model.isSubmitting || (model.currentQuestionIndex < model.questions.count - 1 ? false : model.isSaveDisabled)
    }

    var body: some View {
        VStack {
            Spacer()
            HStack {
                if model.imageInputs.count < 10{
                    ImagePicker(
                        onChange: { inputs in
                            model.imageInputs.append(contentsOf: inputs)
                            saveToLocalStorage?()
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
                        Task {
                            await model.saveJournal(viewModel: viewModel)
                            onCreate?()
                            dismiss()
                        }
                    }
                }) {
                    if model.isSubmitting {
                        ProgressView()
                            .padding(.horizontal, 16)

                    }else{
                        Text(model.currentQuestionIndex < model.questions.count - 1 ? "Next" : "Submit")
                    }
                }
                .buttonStyle(.primarySmall, isDisabled: isDisabled)
                .locked(for: .journal)
                .disabled(isDisabled)
            }
            .padding(.horizontal, 4)
            .padding(.vertical, 8)
            .cornerRadius(8)
        }
    }
}
