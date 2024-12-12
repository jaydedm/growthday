import SwiftUI
import Charts

struct DailyLifeScoresLandingView: View {
    @State private var isTakingLifeScoreAssessment = false
    @State private var progress: Int = 0
    @State private var numberOfScores: Int = 0
    @State var chartData: [ChartData] = []
    @Environment(LifeScoresLandingViewModel.self) private var viewModel
    
    var body: some View {
        ZStack {
            ScrollView {
                Spacer(minLength: 24)
                
                NavigationLink {
                    LifeScoresHistoryScreen()
                } label: {
                    LifeScoresProgressView(
                        progress: $progress,
                        heading: "PAST 30 DAYS",
                        numberOfScores: $numberOfScores
                    )
                }
                
               Spacer(minLength: 32)
                
                LifeScoreChart(
                    data: $chartData
                )
                .padding([.leading, .trailing], 12)
                .frame(minHeight: 160)
            }
            .padding([.leading, .trailing], 16)
            
            VStack {
                Spacer()
                
                Button("Take Assessment") {
                    isTakingLifeScoreAssessment = true
                }
                .buttonStyle(.primary)
                .locked([.starter, .pro, .mastery, .highPerformanceSystem], for: .lifescores)
            }
            .padding([.leading, .trailing], 16)
            .padding(.bottom, 12)
        }
        .onAppear(perform: updateDailyScoresData)
        .onChange(of: isTakingLifeScoreAssessment, refreshLifeScores)
        .onChange(of: viewModel.dailyScores.count, updateDailyScoresData)
        .fullScreenCover(isPresented: $isTakingLifeScoreAssessment) {
            NavigationView {
                LifeScoresAssessmentView(isAssessmentDaily: true, isIncludingReflection: false, reflectionContent: {})              
            }
        }
    }
    
    private func refreshLifeScores() {
        Task {
            if !isTakingLifeScoreAssessment {
                await viewModel.getLifeScores()
            }
        }
    }
    
    private func updateDailyScoresData() {
        numberOfScores = viewModel.dailyScores.count
        
        progress = viewModel.getAverage(
            scores: viewModel.dailyScores.map { $0.averageScorePercentage },
            maxScore: viewModel.dailyScores.count * 100
        )
        
        chartData = viewModel.dailyScores.map {
            ChartData(
                date: $0.createdAt.foundationDate,
                score: $0.averageScorePercentage
            )
        }
    }
}

struct DailyLifeScoresLandingViewProvider: PreviewProvider {
    static var previews: some View {
        NavigationStack {
            DailyLifeScoresLandingView()
                .environment(AuthSessionModel())
                .environment(LifeScoresLandingViewModel())
        }
    }
}

