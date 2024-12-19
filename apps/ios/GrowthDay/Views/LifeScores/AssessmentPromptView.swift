import SwiftUI

struct AssessmentPromptView: View {
    var prompt: AssessmentPrompt
    var onResponse: ([AssessmentPrompt: Int]) -> ()
    let columns = (0...4).map { _ in GridItem(.flexible()) }
    
    @State private var selectedOption: Int?
    
    var body: some View {
        VStack(alignment: .center) {
            Spacer()
            
            if let iconName = prompt.iconName {
                Image(iconName)
                    .resizable()
                    .aspectRatio(contentMode: .fit)
                    .frame(width: 40, height: 40)
                    .padding(.bottom, 20)
            }
            
            Text(prompt.text)
                .typography(.heading3)
                .padding(.bottom, 8)
                .foregroundStyle(.textPrimary)
            
            Text(prompt.description)
                .typography(.body)
                .multilineTextAlignment(.center)
                .foregroundStyle(.textSecondary)
                .padding(.bottom, 28)
            
            LazyVGrid(columns: columns, spacing: 18) {
                ForEach(1...prompt.maxValue, id: \.self) { Option($0) }
            }
            .padding(.bottom, 32)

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
                    
            }
            .foregroundStyle(.textSecondary)
            
            Spacer()
        }
        .transition(.asymmetric(insertion: .move(edge: .trailing), removal: .move(edge: .leading)))
        .padding([.leading, .trailing], 48)
    }
    
    @ViewBuilder
    private func Option(_ option: Int) -> some View {
        let isSelectedOption = option == selectedOption
        ZStack {
            Circle()
                .fill(isSelectedOption ? .accent : .clear)
                .stroke(
                    .iconPrimary.opacity(isSelectedOption ? 0 : 0.12),
                    style: StrokeStyle(lineWidth: 2, lineCap: .round)
                )
            
            Text("\(option)")
                .foregroundStyle(isSelectedOption ? .white : .textPrimary)
        }
        .frame(width: 44, height: 44)
        .highPriorityGesture(
            TapGesture().onEnded {
                let impactMed = UIImpactFeedbackGenerator(style: .medium)
                   impactMed.impactOccurred()
                handleTap([prompt: option])
                
            }
        )
    }
    
    private func handleTap(_ response: [AssessmentPrompt: Int]) {
        selectedOption = response.values.first
        onResponse(response)
    }
}
