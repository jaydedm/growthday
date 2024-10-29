import SwiftUI

struct DailyLifeScoresHistoryView: View {
    @State private var isTakingLifeScoreAssessment = false
    @Environment(LifeScoresHistoryScreen.ViewModel.self) private var viewModel
    
    var body: some View {
        @Bindable var viewModelBinding = viewModel
        
        ZStack {
            ScrollView {
                Spacer(minLength: 20)
                
                FilterBar(selectedItem: $viewModelBinding.selectedFilterItem, filterItems: $viewModelBinding.filterItems, isShowingIcons: false)
                
                Spacer(minLength: 28)
                
                LifeScoreChart(data: $viewModelBinding.filteredDailyLifeScoresData)
                    .padding(.top, 8)
                    .padding([.leading, .trailing], 12)
                    .frame(minHeight: 160)
                
                Spacer(minLength: 32)
                
                if viewModel.dailyScores.count > 2 {
                    let count = viewModel.dailyScores.count
                    Insight(
                        mostRecentScore: viewModel.dailyScores[count - 1].averageScorePercentage,
                        secondMostRecentScore: viewModel.dailyScores[count - 2].averageScorePercentage
                    )
                    
                    Spacer(minLength: 32)
                }
                
                HStack {
                    Text("Score Activity")
                    Spacer()
                }
                .typography(.heading3)
                
                DailyActivityScores(dailyLifeScores: $viewModelBinding.dailyScores)
                    .padding(.bottom, 24)
            }
            .scrollIndicators(.hidden)
            .padding([.leading, .trailing], 16)
        }
        .onAppear(perform: viewModel.filterDailyLifeScoresData)
        .onChange(of: viewModel.dailyScores.count, viewModel.filterDailyLifeScoresData)
        .onChange(of: viewModel.lifeScoresPeriod, viewModel.filterDailyLifeScoresData)
        .onChange(of: viewModel.selectedFilterItem.text, viewModel.filterDailyLifeScoresData)
        .fullScreenCover(isPresented: $isTakingLifeScoreAssessment) {
            NavigationView {
                LifeScoresAssessmentView(isAssessmentDaily: true)                
            }
        }
    }
}

struct DailyActivityScores: View {
    @Binding var dailyLifeScores: [DailyLifescore]
    @State private var expandedSections: [Int:Bool] = [:]
    
    var body: some View {
        ForEach(0...6, id: \.self) { index in
            let mostRecentScore = getDailyLifeScore(at: dailyLifeScores.count - index)
            let secondMostRecentScore = getDailyLifeScore(at: dailyLifeScores.count - (index + 1))
            
            if let mostRecentScore {
                Section(
                    isExpanded: isSectionExpanded(id: index),
                    content: {
                        ScrollView(.horizontal) {
                            HStack {
                                ScoresListItem(
                                    score: mostRecentScore.clarityScore,
                                    text: "Clarity",
                                    delta: getScoreDelta(
                                        score1: mostRecentScore.clarityScore,
                                        score2: secondMostRecentScore?.clarityScore
                                    )
                                )
                                ScoresListItem(
                                    score: mostRecentScore.energyScore,
                                    text: "Energy",
                                    delta: getScoreDelta(
                                        score1: mostRecentScore.energyScore,
                                        score2: secondMostRecentScore?.energyScore
                                    )
                                )
                                ScoresListItem(
                                    score: mostRecentScore.necessityScore,
                                    text: "Necessity",
                                    delta: getScoreDelta(
                                        score1: mostRecentScore.necessityScore,
                                        score2: secondMostRecentScore?.necessityScore
                                    )
                                )
                                ScoresListItem(
                                    score: mostRecentScore.productivityScore,
                                    text: "Productivity",
                                    delta: getScoreDelta(
                                        score1: mostRecentScore.productivityScore,
                                        score2: secondMostRecentScore?.productivityScore
                                    )
                                )
                                ScoresListItem(
                                    score: mostRecentScore.influenceScore,
                                    text: "Influence",
                                    delta: getScoreDelta(
                                        score1: mostRecentScore.influenceScore,
                                        score2: secondMostRecentScore?.influenceScore
                                    )
                                )
                                ScoresListItem(
                                    score: mostRecentScore.courageScore,
                                    text: "Courage",
                                    delta: getScoreDelta(
                                        score1: mostRecentScore.courageScore,
                                        score2: secondMostRecentScore?.courageScore
                                    )
                                )
                                ScoresListItem(
                                    score: mostRecentScore.movementScore,
                                    text: "Movement",
                                    delta: getScoreDelta(
                                        score1: mostRecentScore.movementScore,
                                        score2: secondMostRecentScore?.movementScore
                                    )
                                )
                                ScoresListItem(
                                    score: mostRecentScore.moodScore,
                                    text: "Mood",
                                    delta: getScoreDelta(
                                        score1: mostRecentScore.moodScore,
                                        score2: secondMostRecentScore?.moodScore
                                    )
                                )
                                ScoresListItem(
                                    score: mostRecentScore.sleepScore,
                                    text: "Sleep",
                                    delta: getScoreDelta(
                                        score1: mostRecentScore.sleepScore,
                                        score2: secondMostRecentScore?.sleepScore
                                    )
                                )
                                ScoresListItem(
                                    score: mostRecentScore.nutritionScore,
                                    text: "Nutrition",
                                    delta: getScoreDelta(
                                        score1: mostRecentScore.nutritionScore,
                                        score2: secondMostRecentScore?.nutritionScore
                                    )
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
                            text: "Daily Habit Score",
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
    
    private func getDailyLifeScore(at position: Int) -> DailyLifescore? {
        guard position >= 0, position < dailyLifeScores.count else { return nil }
        return dailyLifeScores[position]
    }
}

struct ScoresListItem: View {
    @State var score: Int
    @State var text: String
    @State var delta: Int
    
    var body: some View {
        VStack {
            Text("\(score)")
                .padding()
                .typography(.heading2)
                .foregroundStyle(.textPrimary)
            
            Divider()
                .padding(.bottom, 8)
            
            VStack {
                Spacer()
                 
                Text(text)
                    .typography(.subHeading2)
                    .multilineTextAlignment(.center)
                    .padding(.horizontal, 4)
                    .padding(.bottom, 2)
                
                if delta == 0 {
                    EmptyView()
                } else if delta > 0 {
                    Text("+\(String(describing: delta))%")
                        .foregroundStyle(.green)
                        .typography(.bodySmall)
                } else {
                    Text("\(String(describing: delta))%")
                        .foregroundStyle(.red)
                        .typography(.bodySmall)
                }

                Spacer()
            }
        }
        .padding([.top, .bottom], 10)
        .frame(width: 132)
        .background {
            RoundedRectangle(cornerRadius: 10)
                .fill(.neutral100)
        }
    }
}

/// requires the current lifescore and the one right before that.
struct ActivityScoreSectionHeader: View {
    @State var header: String
    @State var text: String
    @State var progress: Int
    @Binding var isExpanded: Bool
    
    var body: some View {
        HStack {
            ProgressCircle(progress: progress)
            
            VStack(alignment: .leading) {
                Text(header)
                    .typography(.overline)
                    .foregroundStyle(.textSecondary)
                
                Text(text)
                    .typography(.heading5)
                    .foregroundStyle(.textPrimary)
            }
            
            Spacer()
            
            Image(systemName: $isExpanded.wrappedValue ? "chevron.down" : "chevron.right")
                .fontWeight(.thin)
                .foregroundStyle(.blue)
        }
        .padding([.top, .bottom], 20)
        .padding([.leading, .trailing], 16)
    }
}

struct Insight: View {
    @State var mostRecentScore: Int
    @State var secondMostRecentScore: Int
    @State var header = "AVG SCORE"
    @State var text = ""
    
    private func createText() {
        let delta = Double(mostRecentScore) / Double(secondMostRecentScore)
        let deltaAsInt = Int((delta - 1) * 100)
        
        if deltaAsInt > 0 {
            text = "Your scores have improved \(deltaAsInt)% since the last time."
        } else {
            text = "Your scores have decreased \(deltaAsInt)% since the last time."
        }
    }
    
    var body: some View {
        HStack {
            ProgressCircle(progress: mostRecentScore)
            
            VStack(alignment: .leading) {
                Text(header)
                    .typography(.overline)
                    .foregroundStyle(.textSecondary)
                
                Text(text)
                    .typography(.heading5)
                    .foregroundStyle(.textPrimary)
            }
        }
        .onAppear(perform: createText)
        .padding([.top, .bottom], 20)
        .padding([.leading, .trailing], 20)
        .background {
            RoundedRectangle(cornerRadius: 10)
                .fill(.neutral50)
        }
    }
}

struct ProgressCircle: View {
    @State var progress: Int
    
    var body: some View {
        ZStack {
            Circle()
                .stroke(Color.black.opacity(0.12), style: StrokeStyle(lineWidth: 4, lineCap: .round))
                .rotationEffect(.degrees(-90))
            
            Circle()
                .trim(from: 0.0, to: Double(progress) / Double(100))
                .stroke(Color.blue, style: StrokeStyle(lineWidth: 4, lineCap: .round))
                .rotationEffect(.degrees(-90))
            
            Text("\(Int(progress))%")
                .typography(.subHeading1)
                .foregroundStyle(.blue)
        }
        .frame(width: 72, height: 72)
        .padding([.leading, .trailing], 12)
    }
}

struct DailyLifeScoresViewProvider: PreviewProvider {
    static var previews: some View {
        NavigationStack {
            DailyLifeScoresHistoryView()
                .environment(LifeScoresHistoryScreen.ViewModel())
        }
    }
}
