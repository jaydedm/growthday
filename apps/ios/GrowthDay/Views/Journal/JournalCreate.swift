import SwiftUI
import Amplify

struct JournalCreate: View {
    @State private var model = CreateJournalModel()
    @State private var isPrivacyModalPresented = false
    @Environment(\.dismiss) private var dismiss
    var viewModel: SearchJournalModel

    @AppStorage("journal_type") private var localSelectedJournalTypeRaw: String = JournalType.custom.rawValue
    @AppStorage("journal_responses") private var responsesData: Data = Data()
    @AppStorage("journal_images") private var imageInputsData: Data = Data()
    @AppStorage("journal_questions") private var questionsData: Data = Data()

    var body: some View {

        VStack(alignment: .leading) {
            FilterBar(selectedItem: Binding<any Filterable>(
                get: { model.selectedJournalType as any Filterable },
                set: { model.handleJournalTypeChange($0 as! JournalType) }
            ), filterItems: $model.journalTypes)

            if model.selectedJournalType != .custom{
                HStack{
                    Spacer()
                    Button(action: { model.handleJournalTypeChange(.custom)}) {
                        Text("Clear Prompt")
                    }.buttonStyle(.inline)
                }

            }
            if !model.questions.isEmpty {
                ScrollView(.horizontal) {
                    HStack {
                        ForEach(model.imageInputs) { input in
                            ImageViewer(imageInput: input, height: 60, width: 60, enableFullScreen: true, showDeleteIcon: true) {_ in
                                model.imageInputs.removeAll { $0.id == input.id }
                                saveToLocalStorage()
                            }
                            .padding(.all, 2)
                        }
                        Spacer()
                    }
                }
                ZStack {

                    JournalInput(
                        questions: model.questions,
                        autoFocus: true,
                        responses: $model.responses,
                        currentQuestionIndex: $model.currentQuestionIndex ,
                        saveToLocalStorage: saveToLocalStorage
                    )
                    JournalCreateAction(model: $model, viewModel: viewModel, saveToLocalStorage: saveToLocalStorage)
                }
            }
            Spacer()
        }
        .background(Color(UIColor.systemBackground))
        .padding(.horizontal, 16)
        .padding(.vertical, 8)
        .onAppear(perform: loadFromLocalStorage)
        .alert(isPresented: $model.showTypeChangeAlert, content: typeChangeAlert)
        .environment(viewModel)
        .toolbar {
            Toolbars.journalEditToolbar(title: "Create Entry", isPrivacyModalPresented: $isPrivacyModalPresented, dismiss: dismiss)
        }
    }
    func currentDateFormatted() -> String {
        let formatter = DateFormatter()
        formatter.dateFormat = "MMMM d, yyyy"
        return formatter.string(from: Date())
    }

    private func typeChangeAlert() -> Alert {
        Alert(
            title: Text("Change Journal Type"),
            message: Text("By switching your prompt, all written content will be removed. Would you like to proceed?"),
            primaryButton: .destructive(Text("Proceed")) {
                if let newType = model.pendingJournalTypeChange {
                    model.selectedJournalType = newType
                    model.initializeQuestionsAndResponses()
                    model.initializeQuestionsAndResponses()
                    model.pendingJournalTypeChange = nil
                }
            },
            secondaryButton: .cancel()
        )
    }

    private func saveToLocalStorage() {
        localSelectedJournalTypeRaw = model.selectedJournalType.rawValue
        responsesData = try! JSONEncoder().encode(model.responses)
        imageInputsData = try! JSONEncoder().encode(model.imageInputs)
        questionsData = try! JSONEncoder().encode(model.questions)
    }

    private func loadFromLocalStorage() {
        if let _localSelectedJournalType = JournalType(rawValue: localSelectedJournalTypeRaw) {
            model.selectedJournalType = _localSelectedJournalType
            if let _questions = (try? JSONDecoder().decode([String].self, from: questionsData)) {
                model.questions = _questions
            } else {
                model.initializeQuestionsAndResponses()
            }
            model.responses = (try? JSONDecoder().decode([String].self, from: responsesData)) ?? []
            model.imageInputs = (try? JSONDecoder().decode([ImageInput].self, from: imageInputsData)) ?? []

        } else {
            model.initializeQuestionsAndResponses()
        }
    }
}

// Safe subscript for arrays to prevent out-of-bounds access
extension Collection {
    subscript(safe index: Index) -> Element? {
        return indices.contains(index) ? self[index] : nil
    }
}
