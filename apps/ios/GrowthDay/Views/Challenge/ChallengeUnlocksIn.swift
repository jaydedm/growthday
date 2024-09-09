import SwiftUI

struct ChallengeUnlocksIn: View {
    var secondsToStart: Int
    var color: Color = .secondary
    
    @State private var timeLeftString: String = ""
    @State private var remainingTime: TimeInterval
    @State private var timer: Timer?
    
    init(secondsToStart: Int, color: Color = .secondary) {
        self.secondsToStart = secondsToStart
        self.color = color
        _remainingTime = State(initialValue: TimeInterval(secondsToStart))
    }
    
    var body: some View {
        HStack(spacing: 4) {
            Image(systemName: "lock")
                .font(.system(size: 14))
                .foregroundColor(color)
            Text("Unlocks in \(timeLeftString)")
                .typography(.body)
                .foregroundColor(color)
        }
        .onAppear(perform: startCountdown)
        .onDisappear {
            timer?.invalidate()
        }
    }
    
    private func startCountdown() {
        timeLeftString = Formatters.howLongUntil(remainingTime)
        
        // Start timer when remaining time is less than an hour
        if remainingTime <= 3600 {
            timer = Timer.scheduledTimer(withTimeInterval: 1, repeats: true) { _ in
                guard remainingTime > 0 else {
                    timer?.invalidate()
                    timer = nil
                    return
                }
                remainingTime -= 1
                timeLeftString = Formatters.howLongUntil(remainingTime)
            }
        }
    }
    
    
}
