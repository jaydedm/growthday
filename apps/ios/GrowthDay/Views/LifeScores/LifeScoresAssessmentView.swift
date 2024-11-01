import SwiftUI

struct LifeScoresAssessmentView: View {
    let isAssessmentDaily: Bool
    let assessmentViewModel = LifeScoresAssessmentViewModel()
    
    @State var isSubmitting: Bool = false
    @State var selectedTab: AssessmentPrompt = .clarity
    @State var currentPromptIndex = 0
    @State var currentScores: [AssessmentPrompt: Int] = [:]
    @State var assessmentPrompts: [AssessmentPrompt] = []
    @Environment(\.dismiss) private var dismiss
    @Environment(GrowthCoinSnackbar.self) private var growthCoinSnackBar
    
    
    var body: some View {
        ZStack {
            TabView(selection: $selectedTab) {
                ForEach(assessmentPrompts, id: \.self) {
                    AssessmentPromptView(prompt: $0, onResponse: { handleNewScore($0) })
                        .tag($0)
                }
            }
            .tabViewStyle(.page(indexDisplayMode: .never))
            
            VStack {
                Spacer()
                
                HStack(alignment: .center) {
                    ForEach(0...9, id: \.self) {index in
                        if assessmentPrompts.count == 10 {
                            let prompt = assessmentPrompts[index]
                            let isComplete = currentScores[prompt] != nil
                            let isSelected = index == currentPromptIndex
                            
                            Circle()
                                .fill(isComplete ? .orange : .neutral300)
                                .frame(width: 6, height: 6)
                                .scaleEffect(isSelected ? 1.5 : 1)
                        }
                    }
                }
                .padding(.bottom, 48)
            }
        }
        .onAppear(perform: onAppear)
        .onChange(of: selectedTab) {
            withAnimation {
                currentPromptIndex = assessmentPrompts.firstIndex(of: selectedTab) ?? 0
            }
        }
        .frame(width: UIScreen.main.bounds.width)
        .toolbar {
            Toolbars.lifeScoresAssessmentToolbar(dismiss: dismiss)
        }
    }
    
    private func onAppear() {
        UIPageControl.appearance().currentPageIndicatorTintColor = .orange
        UIPageControl.appearance().pageIndicatorTintColor = .neutral200
        
        if isAssessmentDaily {
            selectedTab = .clarity
            assessmentPrompts = AssessmentPrompt.dailyPrompts
        } else {
            selectedTab = .health
            assessmentPrompts = AssessmentPrompt.wholeLifePrompts
        }
    }
    
    private func handleNewScore(_ response: [AssessmentPrompt: Int]) {
        
        /// Note on `uniquingKeysWith`: if a user goes back and updates a response, we'll replace the old response with the new one
        currentScores.merge(response, uniquingKeysWith: { (key, value) in value })
        
        let isAssessmentComplete = currentScores.keys.count == assessmentPrompts.count
        if isAssessmentComplete {
            
            guard !isSubmitting else { return }
            
            isSubmitting = true
            Task {
                await assessmentViewModel.createLifeScore(from: currentScores)
                
                dismiss()
                
                if let coinTransaction = await assessmentViewModel.createGrowthCoins(
                    sourceEvent: isAssessmentDaily ? .dailyLifescoreAssessmentCompleted : .wholeLifeLifescoreAssessmentCompleted
                ) {
                    growthCoinSnackBar.title = "Life Score Submitted"
                    growthCoinSnackBar.transaction = coinTransaction
                }
                
                isSubmitting = false
            }
            
            return
        }
        
        /// If the user forgot to answer one and gets to the end, let's help them get back to the one they forgot
        if currentScores.keys.contains(.nutrition) || currentScores.keys.contains(.learning) && !isAssessmentComplete {
            var _index = 0
            var emptyFound = false
            
            while (!emptyFound) {
                if currentScores[assessmentPrompts[_index]] == nil {
                    withAnimation {
                        selectedTab = assessmentPrompts[_index - 1]
                    }
                    emptyFound = true
                    break
                }
                _index += 1
            }
        }
        
        withAnimation {
            nextPrompt()
        }
    }
    
    private func nextPrompt() {
        
        if let index = assessmentPrompts.firstIndex(where: { $0 == selectedTab }), index < assessmentPrompts.count - 1 {
            selectedTab = assessmentPrompts[index + 1]
        }
    }
}
