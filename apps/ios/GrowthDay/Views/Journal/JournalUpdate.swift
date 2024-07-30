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
    
    private var isDisabled: Bool {
      return  isImageProcessing || (currentQuestionIndex < journal.questions.count - 1 ? false : isSaveDisabled && hasChanges)
    }
    
    var body: some View {
        VStack(alignment: .leading) {
            if !journal.questions.isEmpty {
                if let images = journal.images {
                    imageScrollView(images: images)
                }
                ZStack(alignment: .leading) {
                    JournalInput(
                        questions: journal.questions,
                        autoFocus: true,
                        responses: $editedResponses,
                        currentQuestionIndex: $currentQuestionIndex ,
                        saveToLocalStorage: {}
                    )
                    
                    actionButtonsView
                }
            }
            Spacer()
        }
        .background(Color(UIColor.systemBackground))
        .padding(.vertical, 8)
        .padding(.horizontal, 16)
        .navigationBarItems(trailing: navigationBarItems)
    }
    
    
    @ViewBuilder
    private func imageScrollView(images: [JournalImage?]) -> some View {
        ScrollView(.horizontal) {
            HStack {
                ForEach(images.compactMap { $0 }.map { ImageInput(height: $0.height, width: $0.width, URL: $0.s3Key) }) { imageInput in
                    ImageViewer(imageInput: imageInput, height: 60, width: 60, enableFullScreen: true, showDeleteIcon: true) { imageInput in
                        if let index = journal.images?.firstIndex(where: { $0?.s3Key == imageInput.URL }) {
                            journal.images?.remove(at: index)
                            updateJournal()
                        }
                    }
                    .padding(.horizontal, 2)
                    .padding(.bottom, 2)
                }
                Spacer()
            }

        }
    }
    
    @ViewBuilder
    private var actionButtonsView: some View {
        VStack {
            Spacer()
            
            HStack {
                if journal.allowedImageCount > 0 {
                    ImagePicker(
                        onChange: { inputs in
                            let newImages = inputs.map { input in
                                JournalImage(height: input.height, width: input.width, s3Key: input.URL)
                            }
                            journal.images?.append(contentsOf: newImages)
                            updateJournal()
                        },
                        featureName: "journal",
                        access: .private,
                        onProcessingStateChange: { isProcessing in
                            isImageProcessing = isProcessing
                        },
                        maxSelectionCount: journal.allowedImageCount
                    )
                }
               
                Spacer()
                Button(action: {
                    if currentQuestionIndex < journal.questions.count - 1 {
                        currentQuestionIndex += 1
                    } else {
                        updateJournal()
                        dismiss()
                    }
                }) {
                    Text(currentQuestionIndex < journal.questions.count - 1 ? "Next" : "Update")
                }
                .buttonStyle(.primarySmall, isDisabled: isDisabled)
                .disabled(isDisabled)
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
    }
}
