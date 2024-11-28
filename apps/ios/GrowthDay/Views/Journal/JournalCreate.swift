import SwiftUI
import Amplify
import SwiftData

struct JournalCreate: View {
    @State private var model = CreateJournalModel()
    @State private var isPrivacyModalPresented = false
    @State private var showJournalInput = false
    @Environment(\.dismiss) private var dismiss
    @Environment(\.modelContext) private var modelContext
    var viewModel: ListJournalModel
    let localStorageKey = "journal-create"
    
    var isPromptSelectable = true
    var label: String? = nil
    var imageUrl: String? = nil
    var onCreate: (() -> Void)? = nil
    
    var body: some View {
        VStack(alignment: .leading) {
            if isPromptSelectable {
                FilterBar(selectedItem: Binding<any Filterable>(
                    get: { model.selectedJournalType as any Filterable },
                    set: { model.handleJournalTypeChange($0 as! JournalType) }
                ), filterItems: $model.journalTypes)
            }
            
            if model.selectedJournalType != .custom {
                HStack {
                    Spacer()
                    Button(action: { model.handleJournalTypeChange(.custom) }) {
                        Text("Clear Prompt")
                    }
                    .buttonStyle(.inline)
                }
            }
            
            if !model.questions.isEmpty {
                ScrollView(.horizontal) {
                    HStack {
                        ForEach(model.imageInputs) { input in
                            ImageViewer(imageInput: input, height: 60, width: 60, enableFullScreen: true, showDeleteIcon: true) { _ in
                                model.imageInputs.removeAll { $0.id == input.id }
                                saveToLocalStorage()
                            }
                            .padding(.all, 2)
                        }
                        Spacer()
                    }
                }
                
                ZStack {
                    if showJournalInput {
                        JournalInput(
                            questions: model.questions,
                            responses: $model.responses,
                            currentQuestionIndex: $model.currentQuestionIndex,
                            saveToLocalStorage: saveToLocalStorage,
                            label: label,
                            imageUrl: imageUrl
                        )
                    }
                    
                    JournalCreateAction(model: $model, viewModel: viewModel, saveToLocalStorage: saveToLocalStorage, onCreate: onCreate)
                }
            }
            
            Spacer()
        }
        .background(Color(UIColor.systemBackground))
        .padding(.horizontal, 16)
        .padding(.vertical, 8)
        .onAppear {
            loadFromLocalStorage()
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.35) {
                withAnimation {
                    showJournalInput = true
                }
            }
        }
        .alert(isPresented: $model.showTypeChangeAlert, content: typeChangeAlert)
        .environment(viewModel)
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
                    model.pendingJournalTypeChange = nil
                }
            },
            secondaryButton: .cancel()
        )
    }
    
    private func saveToLocalStorage() {
        if isPromptSelectable == false {
            return
        }
        let encodedImages = try? JSONEncoder().encode(model.imageInputs)
        let imagesString = encodedImages.flatMap { String(data: $0, encoding: .utf8) }
        let unsavedJournal = UnsavedJournal(
            id: localStorageKey,
            responses: model.responses,
            questions: model.questions,
            images: imagesString,
            type: model.selectedJournalType.rawValue
        )
        modelContext.insert(unsavedJournal)
        try? modelContext.save()
    }

    private func loadFromLocalStorage() {
        if isPromptSelectable == false {
            model.selectedJournalType = .custom
            model.initializeQuestionsAndResponses()
            return
        }

        do {
            if let savedJournal = try modelContext.fetch(FetchDescriptor<UnsavedJournal>(predicate: #Predicate { $0.id == localStorageKey })).first {
                model.responses = savedJournal.responses
                model.questions = savedJournal.questions ?? []
                model.selectedJournalType = JournalType(rawValue: savedJournal.type ?? JournalType.custom.rawValue) ?? .custom
                if let imagesData = savedJournal.images?.data(using: .utf8) {
                    model.imageInputs = (try? JSONDecoder().decode([ImageInput].self, from: imagesData)) ?? []
                } else {
                    model.imageInputs = []
                }
            } else {
                model.initializeQuestionsAndResponses()
            }
        } catch {
            print("Failed to fetch unsaved journal: \(error)")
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
