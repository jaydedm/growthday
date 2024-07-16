import SwiftUI

struct LifeScoresAssessmentView: View {
    @Environment(\.dismiss) private var dismiss
    @Binding var isAssessmentVisible: Bool
    @State var selectedTab: AssessmentPrompts = .clarity
    
    var body: some View {
        VStack {
            HStack {
                Spacer()
                Button(action: { isAssessmentVisible = false }) {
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
            TabView(selection: $selectedTab) {
                ForEach(AssessmentPrompts.allCases, id: \.self) { prompt in
                    AssessmentPromptView(prompt: prompt.content)
                }
            }.onAppear {
                UIPageControl.appearance().currentPageIndicatorTintColor = .orange
                UIPageControl.appearance().pageIndicatorTintColor = .neutral200
            }
            .tabViewStyle(.page)
            Spacer()
        }.frame(width: UIScreen.main.bounds.width)
    }
}

struct AssessmentPromptView: View {
    var prompt: AssessmentPrompt
    let columns = [
        GridItem(.flexible()),
        GridItem(.flexible()),
        GridItem(.flexible()),
        GridItem(.flexible()),
        GridItem(.flexible())
    ]
    
    var body: some View {
        VStack(alignment: .center) {
            prompt.icon
                .frame(width: 32, height: 32)
                .padding(.bottom, 20)
            
            Text(prompt.title)
                .typography(.heading3)
                .padding(.bottom, 8)
            
                .foregroundStyle(.textPrimary)
            Text(prompt.description)
                .typography(.body)
                .multilineTextAlignment(.center)
                .foregroundStyle(.textSecondary)
                .padding(.bottom, 28)
            
            LazyVGrid(columns: columns, spacing: 18) {
                ForEach(1...prompt.responseRange, id: \.self) { index in
                    ZStack {
                        Circle()
                            .stroke(Color.black.opacity(0.12), style: StrokeStyle(lineWidth: 2, lineCap: .round))
                        Text("\(index)")
                    }.frame(width: 44, height: 44)
                }
            }.padding(.bottom, 32)
            
            HStack {
                Text("Low")
                    .typography(.body)
                    .foregroundStyle(.textSecondary)
                    
                Image(systemName: "arrow.left.and.right")
                    .resizable()
                    .fontWeight(.light)
                    .frame(width: 16, height: 8)
                
                Text("High")
                    .typography(.body)
                    .foregroundStyle(.textSecondary)
                    
            }.foregroundStyle(.textSecondary)
        }.padding([.leading, .trailing], 48)
    }
}
