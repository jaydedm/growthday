import Foundation
import SwiftUI
import SwiftData

struct DashboardJournalScreen: View {
    @Query var cards: [DashboardCardItemModel]
    @Environment(GrowthLoop.self) private var growthLoop
    @Environment(\.dismiss) var dismiss
    @Environment(ListJournalModel.self) private var listJournalModel
    @State private var createJournalModel = CreateJournalModel()
    @State private var status: StreakIndicatorStatus
    @State var journal: Journal?
    var step: GrowthLoopStep
    var onComplete: (() -> Void)? = nil
    
    init(step: GrowthLoopStep, status: StreakIndicatorStatus, onComplete: (() -> Void)?) {
        let order = step.order
        let filter = #Predicate<DashboardCardItemModel> { card in
            card.order == order
        }
        
        self.step = step
        self.status = status
        self.onComplete = onComplete
        _cards = Query(filter: filter)
    }
    
    var body: some View {
        let label = cards.first?.customPrompt ?? "One thing I can get excited about today is ..."
        let imageUrl = cards.first?.image?.url
        
        VStack(alignment: .leading) {
            ZStack {
                if status != .complete {
                    JournalCreate(
                        viewModel: listJournalModel,
                        isPromptSelectable: false,
                        label: label,
                        imageUrl: imageUrl,
                        onCreate: {
                            handleComplete()
                            onComplete?()
                        }
                    )
                } else {
                    if let imageUrl,
                       let journal
                    {
                        JournalUpdate(
                            journal: Binding($journal)!,
                            viewModel: listJournalModel,
                            label: label,
                            imageUrl: imageUrl
                        )
                    }
                }
            }
        }
        .background(Color(UIColor.systemBackground))
        .onAppear {
            createJournalModel.selectedJournalType = .custom
            createJournalModel.initializeQuestionsAndResponses()
            getJournal()
        }
        .onChange(of: listJournalModel.journals) { getJournal() }
    }
    
    private func getJournal() {
        if let journal = listJournalModel.journals.first {
            self.journal = journal
        }
    }
    
    private func handleComplete() {
        growthLoop.complete(step)
    }
}
