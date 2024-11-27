import SwiftUI
import SwiftData

struct EveningReflectionCard: View {
    @Query var cards: [DashboardCardItemModel]
    @State private var isTakingLifeScoreAssessment = false
    @State private var listJournalModel: ListJournalModel?
    @State private var parentId: String?
    @State private var dailyLifeScore: DailyLifescore?
    var status: StreakIndicatorStatus
    
    init(status: StreakIndicatorStatus?) {
        let order = GrowthLoopStep.evening.order
        let filter = #Predicate<DashboardCardItemModel> { $0.order == order }
        
        self.status = status ?? .inComplete
        _cards = Query(filter: filter)
    }
    
    var body: some View {
        VStack {
            if status != .complete {
                Button(action: { isTakingLifeScoreAssessment = true }) {
                    cardContent
                }
            } else {
                NavigationLink(destination: {
                    EveningReflectionReviewScreen(
                        dailyLifeScore: dailyLifeScore,
                        listJournalModel: listJournalModel
                    )
                }) {
                    cardContent
                }
            }
        }
        .fullScreenCover(isPresented: $isTakingLifeScoreAssessment) {
            assessmentView
        }
        .onChange(of: cards) { getJournal() }
        .onChange(of: parentId) { getLifeScoreValue() }
        .onChange(of: status) { getLifeScoreValue() }
        .id(DeepLinks.eveningReflection.rawValue)
    }
    
    @ViewBuilder
    private var cardContent: some View {
        HStack {
            VStack {
                HStack {
                    VStack(alignment: .leading) {
                        Text("Evening Reflection")
                            .typography(.heading5)
                            .fontWeight(.regular)
                            .foregroundStyle(.black.opacity(0.87))
                        
                        Text("Score your day & capture gratitude")
                            .multilineTextAlignment(.leading)
                            .typography(.bodySmall)
                            .foregroundStyle(.black.opacity(0.6))
                    }

                    Spacer()
                }
                
                Spacer()
                
                if status == .complete {
                    if let scoreAverage = dailyLifeScore?.averageScorePercentage {
                        HStack {
                            Text("\(scoreAverage)% |")
                                .typography(.bodySmall)
                            
                            Text("See Recommendations")
                                .typography(.bodySmall)
                            
                            Image(systemName: "chevron.right")
                                .resizable()
                                .frame(width: 6, height: 12)
                            
                            Spacer()
                        }
                        .foregroundStyle(.black.opacity(0.6))
                    }
                }
            }
            
            Spacer()
        }
        .frame(maxWidth: .infinity)
        .padding()
        .background {
            Image("dashboard_evening_journal")
                .resizable()
                .aspectRatio(contentMode: .fill)
        }
        .cornerRadius(12)
    }
    
    private var assessmentView: some View {
        NavigationView {
            LifeScoresAssessmentView(
                isAssessmentDaily: true,
                isIncludingReflection: true,
                parentId: parentId
            ) {
                DashboardJournalScreen(
                    step: .evening,
                    status: .inComplete,
                    onComplete: {
                        isTakingLifeScoreAssessment = false
                    }
                )
                .environment(listJournalModel)
            }
        }
    }
    
    private func getJournal() {
        parentId = "dashboard#\(Date().formattedAsYYYYMMDD)#\(cards.first?.id ?? "")"
        listJournalModel = ListJournalModel(parentId: parentId)
        listJournalModel?.search()
    }
    
    private func getLifeScoreValue() {
        Task {
            if let response = await GrowthDayAPI.query(request: .getDailyLifeScore(by: parentId ?? "")) {
                dailyLifeScore = response.first
            }
        }
    }
}
