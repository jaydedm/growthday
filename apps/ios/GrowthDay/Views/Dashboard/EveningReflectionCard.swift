import SwiftUI
import SwiftData

struct EveningReflectionCard: View {
    @Query var cards: [DashboardCardItemModel]
    @State private var isTakingLifeScoreAssessment = false
    @State private var listJournalModel: ListJournalModel?
    @State private var parentId: String?
    @State private var dailyLifeScore: DailyLifescore?
    var status: StreakIndicatorStatus
    @Environment(GrowthLoop.self) private var growthLoop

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
                .locked([.starter, .pro, .mastery], for: .lifescores)
            } else {
                if let listJournalModel {
                    NavigationLink(destination: {
                        EveningReflectionReviewScreen(
                            dailyLifeScore: dailyLifeScore
                        )

                        .environment(listJournalModel)
                    }) {
                        cardContent
                    }
                    .locked([.starter, .pro, .mastery], for: .lifescores)
                }
            }
        }
        .fullScreenCover(isPresented: $isTakingLifeScoreAssessment) {
            assessmentView
        }
        .onChange(of: cards) {
            Task { await getJournal() }
        }
        .onChange(of: listJournalModel?.journals) {
            if (listJournalModel?.journals.count ?? 0) > 0,
               growthLoop.completionStatus[.evening] != .complete {
                growthLoop.complete(.evening)
            }
        }
        .task {
            await listJournalModel?.refetchIfNeeded()
        }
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
                        Text("Daily Reflection")
                            .typography(.heading5)
                            .fontWeight(.regular)
                            .foregroundStyle(.black.opacity(0.87))

                        Text("Capture gratitude and score your habits")
                            .multilineTextAlignment(.leading)
                            .typography(.caption)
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

                            Text("See Results")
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

    private func getJournal() async {
        parentId = "dashboard#\(Date().formattedAsYYYYMMDD)#\(cards.first?.id ?? "")"
        listJournalModel = ListJournalModel(source: .dashboardEveningReflection, parentId: parentId)
        await listJournalModel?.search()
    }

    private func getLifeScoreValue() {
        Task {
            if let response = await GrowthDayAPI.query(request: .getDailyLifeScore(by: parentId ?? "")) {
                dailyLifeScore = response.first
            }
        }
    }
}
