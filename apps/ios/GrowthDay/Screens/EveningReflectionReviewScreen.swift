import SwiftUI
import SwiftData

struct EveningReflectionReviewScreen: View {
    var dailyLifeScore: DailyLifescore?
    var listJournalModel: ListJournalModel?
    @Environment(\.dismiss) private var dismiss
    @Query var cards: [DashboardCardItemModel]
    @State var dailyLifeScores: [DailyLifescore] = []
    @State var journal: Journal?
    
    init(dailyLifeScore: DailyLifescore?, listJournalModel: ListJournalModel?) {
        self.dailyLifeScore = dailyLifeScore
        self.listJournalModel = listJournalModel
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
                if let listJournalModel,
                   let journal
                {
                    NavigationLink(destination:
                        JournalUpdate(
                            journal: Binding($journal)!,
                            viewModel: listJournalModel,
                            label: label,
                            imageUrl: imageUrl
                        )
                    ) {
                        JournalCard(
                            journal: Binding($journal)!,
                            showTypeChip: false,
                            label: label,
                            imageUrl: imageUrl
                        )
                        .environment(listJournalModel)
                        .shadow(color: .black.opacity(0.1), radius: 15, x: 0, y: 10)
                    }
                        
                    Spacer(minLength: 24)
                }
                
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
            .onAppear {
                getJournal()
                getLifeScores()
            }
            .toolbar {
                Toolbars.eveningReviewToolbar("Evening Review", dismiss: dismiss)
            }
        }
        .frame(maxWidth: .infinity)
        .background(.backgroundSecondary)
    }
    
    private func getJournal() {
        if let journal = listJournalModel?.journals.first {
            withAnimation {
                self.journal = journal
            }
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
