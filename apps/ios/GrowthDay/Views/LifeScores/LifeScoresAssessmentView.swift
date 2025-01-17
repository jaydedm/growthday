import SwiftUI

struct LifeScoresAssessmentView<Content: View>: View {
    var isAssessmentDaily: Bool
    var isIncludingReflection: Bool
    var parentId: String?
    @ViewBuilder var reflectionContent: Content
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
                    if $0 == AssessmentPrompt.reflection {
                        if isIncludingReflection {
                            reflectionContent
                        }
                    } else {
                        AssessmentPromptView(prompt: $0, onResponse: { handleNewScore($0) })
                            .tag($0)
                    }
                }
            }
            .tabViewStyle(.page(indexDisplayMode: .never))
        }
        .toolbar {
            ToolbarItem(placement: .principal) {
                VStack {
                    HStack(alignment: .center) {
                        ForEach(Array(assessmentPrompts.enumerated()), id: \.element) { index, prompt in
                                let isComplete = currentScores[prompt] != nil
                                let isSelected = index == currentPromptIndex
                                
                                Circle()
                                    .fill(isComplete ? .orange : .neutral300)
                                    .frame(width: 6, height: 6)
                                    .scaleEffect(isSelected ? 1.5 : 1)
                        }
                    }
                }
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
        .track("LifeScores Assessment")
    }
    
    private func onAppear() {
        UIPageControl.appearance().currentPageIndicatorTintColor = .orange
        UIPageControl.appearance().pageIndicatorTintColor = .neutral200
        
        if isAssessmentDaily {
            selectedTab = .clarity
            assessmentPrompts = AssessmentPrompt.dailyPrompts
            
            if isIncludingReflection {
                assessmentPrompts = AssessmentPrompt.dailyPrompts + [.reflection]
            }
        } else {
            selectedTab = .health
            assessmentPrompts = AssessmentPrompt.wholeLifePrompts
        }
    }
    
    private func handleNewScore(_ response: [AssessmentPrompt: Int]) {
        
        /// Note on `uniquingKeysWith`: if a user goes back and updates a response, we'll replace the old response with the new one
        currentScores.merge(response, uniquingKeysWith: { (key, value) in value })
        
        let assessmentCount = isIncludingReflection ? assessmentPrompts.count - 1 : assessmentPrompts.count
        
        let isAssessmentComplete = currentScores.keys.count == assessmentCount
        if isAssessmentComplete {
            
            guard !isSubmitting else { return }
            
            isSubmitting = true
            Task {
                await assessmentViewModel.createLifeScore(from: currentScores, parentId: parentId)
                
                if !isIncludingReflection {
                    dismiss()
                }
                
                if let coinTransaction = await assessmentViewModel.createGrowthCoins(
                    sourceEvent: isAssessmentDaily ? .dailyLifescoreAssessmentCompleted : .wholeLifeLifescoreAssessmentCompleted
                ) {
                    growthCoinSnackBar.title = "Life Score Submitted"
                    growthCoinSnackBar.transaction = coinTransaction
                }
                
                isSubmitting = false
            }
            
            if !isIncludingReflection {
                return                
            }
        }
        
        /// If the user forgot to answer one and gets to the end, let's help them get back to the one they forgot
        if currentScores.keys.contains(.nutrition) || currentScores.keys.contains(.learning) && !isAssessmentComplete {
            var _index = 0
            var emptyFound = false
            
            while !emptyFound && _index < assessmentPrompts.count {
                if currentScores[assessmentPrompts[_index]] == nil {
                    withAnimation {
                        selectedTab = assessmentPrompts[max(0, _index - 1)]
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
