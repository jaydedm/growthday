import Foundation
import SwiftUI
import SwiftData
import Amplify

struct DashboardJournalScreen: View {
    @Query var cards: [DashboardCardItemModel]
    @Environment(GrowthLoop.self) private var growthLoop
    @Environment(Streaks.self) private var streaks
    @Environment(\.dismiss) var dismiss
    @Environment(ListJournalModel.self) private var listJournalModel
    @State private var createJournalModel = CreateJournalModel()
    @State private var status: StreakIndicatorStatus
    @State var journal: WrappedStruct<Journal?> = WrappedStruct(withItem: nil)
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
                if status != .complete || journal.item == nil  {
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
                    .navigationBarTitle("Create Entry", displayMode: .inline)

                } else {
                    if let imageUrl,
                       var journalBinding = journal.item
                    {
                        JournalUpdate(
                            journal: Binding(get: { journalBinding! }, set: { journalBinding = $0 }),
                            viewModel: listJournalModel,
                            label: label,
                            imageUrl: imageUrl
                        )
                        .navigationBarTitle("Update Entry", displayMode: .inline)

                    }
                }
            }
        }
        .background(Color(UIColor.systemBackground))
        .onAppear {
            createJournalModel.selectedJournalType = .custom
            createJournalModel.initializeQuestionsAndResponses()
            growthLoop.trackTaskProgress(step, status: .taskStart)
            getJournal()
        }
        .onChange(of: listJournalModel.journals) { getJournal() }
    }
    
    private func getJournal() {
        if var _journal = listJournalModel.journals.first {
            _journal.parentId = listJournalModel.parentId
            self.journal.item = _journal
        }
    }
    
    private func handleComplete() {
        growthLoop.complete(step)
    }
}

@Observable
class WrappedStruct<T> {
    var item: T?
    
    init(withItem item: T?) {
        self.item = item
    }
}
