import SwiftUI
import SwiftData

struct JournalUpdate: View {
    var viewModel: ListJournalModel
    var label: String? = nil
    var imageUrl: String? = nil
    @Binding var journal: Journal
    @Environment(\.modelContext) private var modelContext

    @State private var editedResponses: [String]
    @State private var currentQuestionIndex = 0
    @State private var isImageProcessing: Bool = false
    @State private var isPrivacyModalPresented = false
    @State private var isUnsavedChangeModalPresented = false

    @Environment(\.dismiss) var dismiss

    private let localStorageKey: String

    init(journal: Binding<Journal>, viewModel: ListJournalModel, label: String? = nil, imageUrl: String? = nil) {
        self._journal = journal
        self.viewModel = viewModel
        self.label = label
        self.imageUrl = imageUrl

        let responses = journal.wrappedValue.responses?.map { $0 ?? "" } ?? []
        self._editedResponses = State(initialValue: responses)

        self.localStorageKey = "journal-\(journal.wrappedValue.id)"
        if let savedResponses = UserDefaults.standard.array(forKey: self.localStorageKey) as? [String], !savedResponses.isEmpty {
            self._editedResponses = State(initialValue: savedResponses)
        }
        UIView.appearance(whenContainedInInstancesOf: [UIAlertController.self]).tintColor = .systemBlue

    }

    private var isSaveDisabled: Bool {
        return editedResponses.allSatisfy { $0.isEmpty }
    }

    private var hasChanges: Bool {
        guard let originalResponses = journal.responses else {
            return false
        }
        return !zip(originalResponses, editedResponses).allSatisfy { ($0 ?? "") == $1 }
    }

    private var isDisabled: Bool {
        return isImageProcessing || (!hasChanges && isSaveDisabled) || (!isSaveDisabled && !hasChanges && currentQuestionIndex == journal.questions.count - 1)
    }

    var body: some View {
        VStack(alignment: .leading) {
            if !journal.questions.isEmpty {
                JournalPromptButton(journalType: journal.journalType, backgroundColor: .neutral50, isSelected: false, action: { _ in })
                
                if let images = journal.images {
                    imageScrollView(images: images)
                        .padding(.bottom, 4)
                }
                
                ZStack(alignment: .leading) {
                    JournalInput(
                        questions: journal.questions,
                        responses: $editedResponses,
                        currentQuestionIndex: $currentQuestionIndex,
                        saveToLocalStorage: saveToLocalStorage,
                        label: label,
                        imageUrl: imageUrl
                    )
                    actionButtonsView
                }
            }
            Spacer()
        }
        .alert(isPresented: $isUnsavedChangeModalPresented) {
            Alert(
                title: Text("Unsaved Changes"),
                message: Text("Are you sure you want to discard your changes?"),
                primaryButton: .cancel(
                    Text("Keep Editing"),
                    action: {
                        isUnsavedChangeModalPresented = false
                    }
                ),
                secondaryButton: .destructive(
                    Text("Discard Changes"),
                    action: {
                        isUnsavedChangeModalPresented = false
                        clearLocalStorage()
                        dismiss()
                    }
                ))
        }
        .onAppear{
            loadFromLocalStorage()
        }
        .onDisappear{
            if !hasChanges{
               clearLocalStorage()
            }
        }
        .background(Color(UIColor.systemBackground))
        .padding(.vertical, 8)
        .padding(.horizontal, 16)
        .toolbar {
            Toolbars.journalEditToolbar(title: "Update Entry", isPrivacyModalPresented: $isPrivacyModalPresented, dismiss: {
                if hasChanges{
                    isUnsavedChangeModalPresented = true
                }else{
                    dismiss()
                }

            })
        }
        .navigationBarTitle("", displayMode: .inline)

    }

    @ViewBuilder
    private func imageScrollView(images: [JournalImage?]) -> some View {
        ScrollView(.horizontal) {
            HStack {
                ForEach(images.compactMap { $0 }.map { ImageInput(height: $0.height, width: $0.width, URL: $0.s3Key) }) { imageInput in
                    ImageViewer(imageInput: imageInput, height: 60, width: 60, enableFullScreen: true, showDeleteIcon: true) { imageInput in
                        if let index = journal.images?.firstIndex(where: { $0?.s3Key == imageInput.URL }) {
                            Task {
                                journal.images?.remove(at: index)
                                await updateJournal()
                            }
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
                            Task {
                                journal.images?.append(contentsOf: newImages)
                                await updateJournal()
                            }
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
                        Task {
                            await updateJournal()
                            clearLocalStorage()
                            dismiss()
                        }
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


    private func updateJournal() async {
        journal.responses = editedResponses
        await viewModel.update(journal: journal)
    }
    private func loadFromLocalStorage() {
        do {
            if let savedJournal = try modelContext.fetch(FetchDescriptor<UnsavedJournal>(predicate: #Predicate { $0.id == localStorageKey })).first {
                editedResponses = savedJournal.responses
            }
        } catch {
            print("Failed to fetch unsaved journal: \(error)")
        }
    }

    private func saveToLocalStorage() {
        let unsavedJournal = UnsavedJournal(
            id: localStorageKey,
            responses: editedResponses
        )
        modelContext.insert(unsavedJournal)
        try? modelContext.save()
    }

    private func clearLocalStorage() {
        do {
            if let savedJournal = try modelContext.fetch(FetchDescriptor<UnsavedJournal>(predicate: #Predicate { $0.id == localStorageKey })).first {
                modelContext.delete(savedJournal)
                try modelContext.save()
            }
        } catch {
            print("Failed to clear unsaved journal: \(error)")
        }
    }

}
