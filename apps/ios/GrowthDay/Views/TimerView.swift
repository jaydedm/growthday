import SwiftUI

struct TimerView: View {
    var secondsToStart: Int
    var timeLimit: TimeInterval? = nil
    @State private var timeLeftString: String = ""
    @State private var remainingTime: TimeInterval
    @State private var timer: Timer?

    init(secondsToStart: Int, timeLimit: TimeInterval? = nil) {
        self.secondsToStart = secondsToStart
        self.timeLimit = timeLimit
        _remainingTime = State(initialValue: TimeInterval(secondsToStart))
    }

    var body: some View {
        Text(timeLeftString)
            .onAppear(perform: startCountdown)
            .onDisappear {
                timer?.invalidate()
            }
    }

    private func startCountdown() {
        timeLeftString = Formatters.howLongUntil(remainingTime)
        
        // Start timer immediately if no timeLimit is provided, or if remaining time is below timeLimit
        if timeLimit == nil || remainingTime <= timeLimit! {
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
