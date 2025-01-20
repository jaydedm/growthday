import Foundation
import Amplify
import SwiftUI

@Observable
class CreateJournalModel {
    var selectedJournalType: JournalType = .custom
    var journalTypes: [any Filterable] = JournalType.allCases

    var responses: [String] = []
    var questions: [String] = []

    var currentQuestionIndex = 0
    var showTypeChangeAlert = false
    var pendingJournalTypeChange: JournalType?

    var isLoading: Bool = false
    var isImageProcessing: Bool = false
    var imageInputs: [ImageInput] = []
    var isSubmitting = false

    var currentResponseBinding: Binding<String> {
        Binding(
            get: {
                if self.currentQuestionIndex < self.responses.count {
                    return self.responses[self.currentQuestionIndex]
                }
                return ""
            },
            set: {
                if self.currentQuestionIndex < self.responses.count {
                    self.responses[self.currentQuestionIndex] = $0
                }
            }
        )
    }

    var isSaveDisabled: Bool {
        return responses.allSatisfy { $0.isEmpty } && imageInputs.isEmpty
    }

    func handleJournalTypeChange(_ newType: JournalType) {
        if responses.contains(where: { !$0.isEmpty }) {
            pendingJournalTypeChange = newType
            showTypeChangeAlert = true
        } else {
            selectedJournalType = newType
            initializeQuestionsAndResponses()
        }
    }

    func initializeQuestionsAndResponses(question: String? = nil) {
        if let question {
            questions = [question]
        } else if selectedJournalType == .growthPrompt {
            if let promptQuestions = journalPromptQuestions[selectedJournalType] {
                questions = [promptQuestions.randomElement() ?? ""]
            }
        } else if let promptQuestions = journalPromptQuestions[selectedJournalType] {
            questions = promptQuestions
        } else {
            questions = []
        }
        imageInputs = []
        responses = Array(repeating: "", count: questions.count)
        currentQuestionIndex = 0
    }


    func saveJournal(viewModel: ListJournalModel) async {
        isSubmitting = true
        let owner = await AuthSessionModel.getCurrentUser()?.userId
        var customPrompts: [String] = []

        if selectedJournalType == .growthPrompt || selectedJournalType == .custom  {
            if let firstQuestion = questions.first {
                customPrompts.append(firstQuestion)
            }
        }

        let images: [JournalImage?] = imageInputs.map {
           JournalImage(height: $0.height, width: $0.width, s3Key: $0.URL)
           }
           // Call the createJournal function from viewModel
           await viewModel.create(journal: Journal(
               owner: owner,
               images: images,
               datetime: Temporal.DateTime.now(),
               journalType: selectedJournalType,
               customPrompts: customPrompts,
               responses: responses
           ))
        await dismissKeyboard()
        selectedJournalType = .custom
        isSubmitting = false
        initializeQuestionsAndResponses()
    }

    func loadFromJournal(_ journal: Journal) {
        selectedJournalType = journal.journalType
        questions = journal.questions
        responses = journal.responses?.map { $0 ?? "" } ?? [""]
        imageInputs = []


    }

    @MainActor
    private func dismissKeyboard() {
        UIApplication.shared.sendAction(#selector(UIResponder.resignFirstResponder), to: nil, from: nil, for: nil)
    }
}
