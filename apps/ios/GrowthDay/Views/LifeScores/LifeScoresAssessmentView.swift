import SwiftUI

struct LifeScoresAssessmentView: View {
    let isAssessmentDaily: Bool
    let assessmentViewModel = LifeScoresAssessmentViewModel()
    
    @State var selectedTab: AssessmentPrompt = .clarity
    @State var currentScores: [AssessmentPrompt: Int] = [:]
    @State var assessmentPrompts: [AssessmentPrompt] = []
    @Environment(\.dismiss) private var dismiss
    
    
    var body: some View {
        ZStack {
            /// Toolbar
            VStack {
                HStack {
                    Spacer()
                    
                    Button(action: { dismiss() }) {
                        Image(systemName: "xmark")
                            .resizable()
                            .fontWeight(.light)
                            .frame(width: 16, height: 16)
                    }
                }
                .tint(.iconPrimary)
                .padding(.top, 6)
                .padding([.leading, .trailing], 20)
                    
                Spacer()
            }
            .zIndex(2)
            
            /// Assessment Prompts
            VStack {
                Spacer()
                
                TabView(selection: $selectedTab) {
                    ForEach(assessmentPrompts, id: \.self) {
                        AssessmentPromptView(prompt: $0, onResponse: { handleNewScore($0) })
                    }
                }
                .onAppear(perform: onAppear)
                .tabViewStyle(.page)
                
                Spacer()
            }
            .zIndex(1)
            
        }
        .frame(width: UIScreen.main.bounds.width)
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
            Task {
                await assessmentViewModel.createLifeScore(from: currentScores)
                dismiss()
                return
            }
        }
        
        withAnimation(.snappy) {
            nextPrompt()
        }
    }
    
    private func nextPrompt() {
        if let index = assessmentPrompts.firstIndex(where: { $0 == selectedTab }), index < assessmentPrompts.count - 1 {
            selectedTab = assessmentPrompts[index + 1]
        }
    }
}
