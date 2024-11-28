import SwiftUI

struct WholeLifeScoresHistoryView: View {
    @State private var isTakingLifeScoreAssessment = false
    @Environment(LifeScoresHistoryScreen.ViewModel.self) private var viewModel
    
    var body: some View {
        @Bindable var viewModelBinding = viewModel
        
        ZStack {
            ScrollView {
                Spacer(minLength: 20)
                
                FilterBar(selectedItem: $viewModelBinding.selectedFilterItem, filterItems: $viewModelBinding.filterItems, isShowingIcons: false)
                
                Spacer(minLength: 28)
                
                LifeScoreChart(data: $viewModelBinding.filteredMonthlyLifeScoresData)
                    .padding(.top, 8)
                    .padding([.leading, .trailing], 12)
                    .frame(minHeight: 160)
                
                Spacer(minLength: 32)
                
                if viewModel.monthlyScores.count > 2 {
                    let count = viewModel.monthlyScores.count
                    Insight(
                        mostRecentScore: viewModel.monthlyScores[count - 1].averageScorePercentage,
                        secondMostRecentScore: viewModel.monthlyScores[count - 2].averageScorePercentage
                    )
                    
                    Spacer(minLength: 32)
                }
                
                HStack {
                    Text("Score Activity")
                    Spacer()
                }
                .typography(.heading3)
                
                MonthlyActivityScores(monthlyLifeScores: $viewModelBinding.monthlyScores)
                    .padding(.bottom, 24)
            }
            .scrollIndicators(.hidden)
            .padding([.leading, .trailing], 16)
        }
        .onAppear(perform: viewModel.filterDailyLifeScoresData)
        .onChange(of: viewModel.monthlyScores.count, viewModel.filterMonthlyLifeScoresData)
        .onChange(of: viewModel.lifeScoresPeriod, viewModel.filterMonthlyLifeScoresData)
        .onChange(of: viewModel.selectedFilterItem.text, viewModel.filterMonthlyLifeScoresData)
        .fullScreenCover(isPresented: $isTakingLifeScoreAssessment) {
            NavigationView {
                LifeScoresAssessmentView(isAssessmentDaily: true, isIncludingReflection: false, reflectionContent: {})                
            }
        }
    }
}

struct MonthlyActivityScores: View {
    @Binding var monthlyLifeScores: [MonthlyLifescore]
    @State private var expandedSections: [Int:Bool] = [:]
    
    var body: some View {
        ForEach(0..<monthlyLifeScores.count, id: \.self) { index in
            let mostRecentScore = getMonthlyLifeScore(at: monthlyLifeScores.count - index)
            let secondMostRecentScore = getMonthlyLifeScore(at: monthlyLifeScores.count - (index + 1))
            
            if let mostRecentScore {
                Section(
                    isExpanded: isSectionExpanded(id: index),
                    content: {
                        ScrollView(.horizontal) {
                            HStack {
                                ScoresListItem(
                                    score: mostRecentScore.healthScore,
                                    text: AssessmentPrompt.health.text,
                                    delta: getScoreDelta(
                                        score1: mostRecentScore.healthScore,
                                        score2: secondMostRecentScore?.healthScore
                                    ),
                                    maxScore: 10
                                )
                                ScoresListItem(
                                    score: mostRecentScore.mentalAndEmotionalScore,
                                    text: AssessmentPrompt.mentalAndEmotional.text,
                                    delta: getScoreDelta(
                                        score1: mostRecentScore.mentalAndEmotionalScore,
                                        score2: secondMostRecentScore?.mentalAndEmotionalScore
                                    ),
                                    maxScore: 10
                                )
                                ScoresListItem(
                                    score: mostRecentScore.partnerAndLoveScore,
                                    text: AssessmentPrompt.partnerAndLove.text,
                                    delta: getScoreDelta(
                                        score1: mostRecentScore.partnerAndLoveScore,
                                        score2: secondMostRecentScore?.partnerAndLoveScore
                                    ),
                                    maxScore: 10
                                )
                                ScoresListItem(
                                    score: mostRecentScore.familyScore,
                                    text: AssessmentPrompt.family.text,
                                    delta: getScoreDelta(
                                        score1: mostRecentScore.familyScore,
                                        score2: secondMostRecentScore?.familyScore
                                    ),
                                    maxScore: 10
                                )
                                ScoresListItem(
                                    score: mostRecentScore.friendScore,
                                    text: AssessmentPrompt.friends.text,
                                    delta: getScoreDelta(
                                        score1: mostRecentScore.friendScore,
                                        score2: secondMostRecentScore?.friendScore
                                    ),
                                    maxScore: 10
                                )
                                ScoresListItem(
                                    score: mostRecentScore.missionScore,
                                    text: AssessmentPrompt.mission.text,
                                    delta: getScoreDelta(
                                        score1: mostRecentScore.missionScore,
                                        score2: secondMostRecentScore?.missionScore
                                    ),
                                    maxScore: 10
                                )
                                ScoresListItem(
                                    score: mostRecentScore.experienceScore,
                                    text: AssessmentPrompt.experience.text,
                                    delta: getScoreDelta(
                                        score1: mostRecentScore.experienceScore,
                                        score2: secondMostRecentScore?.experienceScore
                                    ),
                                    maxScore: 10
                                )
                                ScoresListItem(
                                    score: mostRecentScore.spiritScore,
                                    text: AssessmentPrompt.spirit.text,
                                    delta: getScoreDelta(
                                        score1: mostRecentScore.spiritScore,
                                        score2: secondMostRecentScore?.spiritScore
                                    ),
                                    maxScore: 10
                                )
                                ScoresListItem(
                                    score: mostRecentScore.financeScore,
                                    text: AssessmentPrompt.finance.text,
                                    delta: getScoreDelta(
                                        score1: mostRecentScore.financeScore,
                                        score2: secondMostRecentScore?.financeScore
                                    ),
                                    maxScore: 10
                                )
                                ScoresListItem(
                                    score: mostRecentScore.learningScore,
                                    text: AssessmentPrompt.learning.text,
                                    delta: getScoreDelta(
                                        score1: mostRecentScore.learningScore,
                                        score2: secondMostRecentScore?.learningScore
                                    ),
                                    maxScore: 10
                                )
                            }
                        }
                        .padding(.bottom, 32)
                        
                        NavigationLink {
                            JournalScreen()
                        } label: {
                            HStack {
                                Image(systemName: "pencil")
                                    .resizable()
                                    .frame(width: 16, height: 16)
                                Text("Write Journal Entry")
                                    .typography(.body)
                            }
                        }
                        .buttonStyle(.secondary)
                        .tint(.blue)
                    },
                    header: {
                        ActivityScoreSectionHeader(
                            header: "\(mostRecentScore.createdAt.foundationDate.toLifeScoresTime())",
                            text: "Whole Life Score",
                            progress: mostRecentScore.averageScorePercentage,
                            isExpanded: isSectionExpanded(id: index))
                    }
                )
                .onTapGesture {
                    withAnimation(.snappy) {
                        expandedSections[index] = !(expandedSections[index] ?? false)
                    }
                }
            }
        }
    }
    
    func getScoreDelta(score1: Int, score2: Int?) -> Int {
        guard score2 != nil else { return 0 }
        
        let delta = Double(score1) / Double(score2!)
        return Int((delta - 1) * 100)
    }
    
    private func isSectionExpanded(id: Int) -> Binding<Bool> {
        return Binding(
            get: { self.expandedSections[id] ?? false },
            set: { self.expandedSections[id] = $0 }
        )
    }
    
    private func getMonthlyLifeScore(at position: Int) -> MonthlyLifescore? {
        guard position >= 0, position < monthlyLifeScores.count else { return nil }
        return monthlyLifeScores[position]
    }
}
