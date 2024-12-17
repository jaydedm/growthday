import SwiftUI

struct PreparingExperienceScreen: View {
    var onComplete: () -> Void
    
    var body: some View {
            VStack {
                Spacer()
                
                Image("app_icon")
                    .resizable()
                    .aspectRatio(contentMode: .fill)
                    .frame(width: 160, height: 160)
                
                
                Text("Please wait while we prepare your experience.")
                        .typography(.heading2)
                        .foregroundColor(.black)
                        .multilineTextAlignment(.center)
                    
                Spacer()
                
                TimedProgressBar(onComplete: onComplete)
                    .padding(.bottom, 24)
            }
            .padding(.horizontal, 16)
            .background {
                Color(UIColor(hexString: "#FBEADE")!).ignoresSafeArea()
                
                VStack(spacing: 0) {
                    Image("notification_background")
                        .resizable()
                        .aspectRatio(contentMode: .fit)
                        .ignoresSafeArea()
                    
                    Spacer()
                }
            }
            .onAppear{
                Analytics.screen(Identifiers.Screens.Onboarding.preparingExperiencePage)
            }
    }
    
    private func handleNext() async {
        
        onComplete()
    }
}

struct TimedProgressBar: View {
    @State private var progress: CGFloat = 0.0
    var totalDuration: CGFloat = 5.0
    
    var onComplete: () -> Void
    
    var body: some View {
        ProgressView(value: progress, total: 1.0)
            .progressViewStyle(LinearProgressViewStyle())
            .onAppear {
                startProgress()
            }
    }
    
    private func startProgress() {
        // Calculate progress increment per frame (assuming 60 frames per second)
        let increment = 1.0 / (totalDuration * 60)
        
        // Use a timer to update the progress
        Timer.scheduledTimer(withTimeInterval: 1.0 / 60.0, repeats: true) { timer in
            withAnimation(.linear(duration: 1.0 / 60.0)) {
                progress += increment
            }
            
            if progress >= 1.0 {
                timer.invalidate()
                onComplete()
            }
        }
    }
}

#Preview {
    PreparingExperienceScreen(onComplete: {})
}

