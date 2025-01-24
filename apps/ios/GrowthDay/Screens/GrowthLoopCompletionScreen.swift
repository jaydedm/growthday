import SwiftUI
import SwiftData
import Amplify
import Lottie

struct GrowthLoopCompletionScreen: View {
    @Environment(\.dismiss) private var dismiss
    @Environment(Streaks.self) private var streaks
    
    var body: some View {
        VStack(alignment: .center) {
            Spacer()
            
            VStack {
                LottieView(animation: .named("fireStreakLoop"))
                    .playing(loopMode: .loop)
            }
            .frame(height: 100)
            .padding(.bottom, 24)
            
            HStack{
                Spacer()
                DashboardStreakCard(horizontalPadding: 8.0)
                    .shadow(color: Color.black.opacity(0.1), radius: 10, x: 0, y: 2)
                    .padding(.bottom, 32)
                Spacer()
            }
           
            
            Text("You are on a \(streaks.activeCount) day streak!")
                .typography(.heading3)
                .padding(.bottom, 20)
            
            HStack {
                Image("growthcoin")
                    .resizable()
                    .frame(width: 20, height: 20)
                Text("+5 GrowthCoin")
                    .typography(.bodySmall)
            }
            .padding(6)
            .background {
                RoundedRectangle(cornerRadius: 6)
                    .fill(.neutral100)
            }
            
            Spacer()
            
            VStack {
                Button("Continue") {
                    dismiss()
                }
                .buttonStyle(.primary)
                .padding(.bottom, 24)
                
                NavigationLink(destination: { LeaderboardScreen() }) {
                    Text("View Leaderboard")
                        .typography(.bodySmall)
                }
                .buttonStyle(.inline)
            }
            .padding(.horizontal, 24)
            .padding(.bottom, 24)
        }
        .background(.elevation1)
        .track("Growth Loop Completion")
    }
}
