import SwiftUI

struct ChallengeProgressBar: View {
    var totalTasksCount: Int
    var completedTasksCount: Int
    var isShowingCount: Bool = false
    var textColor: Color = .white
    var progressColor: Color = .accentColor
    
    var body: some View {
        HStack(alignment: .center) {
            ProgressView(value: Double(completedTasksCount), total: Double(totalTasksCount))
                .progressViewStyle(LinearProgressViewStyle(tint: totalTasksCount == completedTasksCount ? .green : progressColor))
                .frame(height: 8)
                .background(Color.gray.opacity(0.3))
                .cornerRadius(4)
            
            if isShowingCount {
                Text("\(completedTasksCount)/\(totalTasksCount)")
                    .typography(.bodySmall)
                    .foregroundColor(textColor)
                    .padding(.leading, 8)
            }
        }
    }
}
