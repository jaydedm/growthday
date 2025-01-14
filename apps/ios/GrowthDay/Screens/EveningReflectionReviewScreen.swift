import SwiftUI
import SwiftData
import Amplify

struct EveningReflectionReviewScreen: View {
    var dailyLifeScore: DailyLifescore?
    @Environment(ListJournalModel.self) private var listJournalModel
    @Environment(GrowthLoop.self) private var growthLoop
    @Environment(\.dismiss) private var dismiss
    @Environment(\.openURL) private var openUrl
    @Query var cards: [DashboardCardItemModel]
    @State var dailyLifeScores: [DailyLifescore] = []
    @State var journal: WrappedStruct<Journal> = WrappedStruct(withItem: Journal(datetime: Temporal.DateTime.now(), journalType: JournalType.custom))
    @State private var isJournalCreationSheetPresented = false

    init(dailyLifeScore: DailyLifescore?) {
        self.dailyLifeScore = dailyLifeScore
        let order = GrowthLoopStep.evening.order
        let filter = #Predicate<DashboardCardItemModel> { $0.order == order }
    
        _cards = Query(filter: filter)
    }
    
    var body: some View {
        let secondMostRecentScore = getDailyLifeScore(at: dailyLifeScores.count - 2)
        let label = cards.first?.customPrompt ?? "One thing I can get excited about today is ..."
        let imageUrl = cards.first?.image?.url
        
        ScrollView {
            VStack {
                Spacer(minLength: 12)
                if let journal = journal.item, journal.responses != nil  {
                    NavigationLink(destination: {
                        JournalUpdate(
                            journal: Binding($journal.item)!,
                            viewModel: listJournalModel,
                            label: label,
                            imageUrl: imageUrl
                        )
                    }) {
                        JournalCard(
                            journal: Binding($journal.item)!,
                            showTypeChip: false,
                            label: label,
                            imageUrl: imageUrl
                        )
                        .environment(listJournalModel)
                        .shadow(color: .black.opacity(0.1), radius: 15, x: 0, y: 10)
                        
                    }
                }else{
                    Button(action: {isJournalCreationSheetPresented = true}){
                        JournalCard(
                            journal: Binding($journal.item)!,
                            showTypeChip: false,
                            label: label,
                            imageUrl: imageUrl
                        )
                        .environment(listJournalModel)
                        .shadow(color: .black.opacity(0.1), radius: 15, x: 0, y: 10)
                    }
                }
                        
                Spacer(minLength: 24)
                
                if !dailyLifeScores.isEmpty,
                   let dailyLifeScore
                {
                    VStack {
                        HStack {
                            Text("Daily Scores")
                                .typography(.heading3)
                                .foregroundStyle(.textPrimary)
                            
                            Spacer()
                        }
                        .padding(.horizontal, 16)
                        
                        Spacer(minLength: 12)
                        
                        DailyActivityScoreListView(
                            mostRecentScore: dailyLifeScore,
                            secondMostRecentScore: secondMostRecentScore
                        )
                    }
                }
                
                Spacer()
            }
            .sheet(isPresented: $isJournalCreationSheetPresented) {
                JournalCreate(
                    viewModel: listJournalModel,
                    isPromptSelectable: false,
                    label: label,
                    imageUrl: imageUrl,
                    onCreate: {
                        isJournalCreationSheetPresented = false
                    }
                )
                .presentationDragIndicator(.visible)

            }
            .onAppear {
                getJournal()
                getLifeScores()
                growthLoop.trackTaskProgress(.evening, status: .taskStart)
            }
            .onChange(of: listJournalModel.journals) { getJournal() }
            .toolbar {
                Toolbars.eveningReviewToolbar(
                    "Evening Review",
                    dismiss: dismiss,
                    openUrl: openUrl
                )
            }
        }
        .frame(maxWidth: .infinity)
        .background(.backgroundSecondary)
        .track("Evening Reflection")
    }
    
    private func getJournal() {
        if var _journal = listJournalModel.journals.first,
           let _parentId = listJournalModel.parentId
        {
            _journal.parentId = _parentId
            self.journal.item = _journal
        }
    }
    
    private func getLifeScores() {
        Task {
            if let response = await GrowthDayAPI.query(request: .listDailyLifeScoresByOwnerAndCreatedAt(2, nextToken: nil)) {
                withAnimation {
                    dailyLifeScores.append(contentsOf: response)
                }
            }
        }
    }
    
    private func getDailyLifeScore(at position: Int) -> DailyLifescore? {
        guard position >= 0, position < dailyLifeScores.count else { return nil }
        return dailyLifeScores[position]
    }
}
