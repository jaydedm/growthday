import SwiftUI

struct ChallengeUnlocksIn: View {
    var secondsToStart: Int
    var timeLimit: TimeInterval? = nil // Optional time limit
    var color: Color = .secondary

    var body: some View {
        HStack(spacing: 4) {
            Image(systemName: "lock")
                .font(.system(size: 14))
                .foregroundColor(color)
            HStack(spacing: 4) {
                Text("Unlocks in ")
                    .typography(.body)
                    .foregroundColor(color)
                TimerView(secondsToStart: secondsToStart, timeLimit: timeLimit)
                    .typography(.body)
                    .foregroundColor(color)
            }
        }
    }
}
