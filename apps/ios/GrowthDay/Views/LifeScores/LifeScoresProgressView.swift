import SwiftUI

struct LifeScoresProgressView: View {
    @Binding var progress: Int
    var heading: String
    @Binding var numberOfScores: Int
    @State var scoresText = ""
    
    var body: some View {
        HStack {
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
            
            VStack(alignment: .leading) {
                Text(heading)
                    .typography(.overline)
                    .foregroundStyle(.textSecondary)
                
                Text("\(scoresText)")
                    .typography(.heading5)
                    .foregroundStyle(.textPrimary)
                
                HStack(alignment: .center) {
                    Text("View History")
                        .typography(.body)
                        .foregroundStyle(.textPrimary)
                    
                    Image(systemName: "chevron.right")
                        .resizable()
                        .frame(width: 5, height: 8)
                        .fontWeight(.light)
                        .tint(.textPrimary)
                }
            }
            
            Spacer()
        }
        .onAppear(perform: updateScoresText)
        .onChange(of: numberOfScores, updateScoresText)
    }
    
    private func updateScoresText() {
        withAnimation(.snappy) {
            switch numberOfScores {
            case 0:
                scoresText = "No Scores Yet"
            case 1:
                scoresText = "1 Score"
            default:
                scoresText = "\(numberOfScores) Scores"
            }
        }
    }
}
