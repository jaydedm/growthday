import SwiftUI

struct PreparingExperienceScreen: View {
    var onComplete: () -> Void
    
    var body: some View {
        
        ZStack {
            Color(UIColor(hexString: "#FBEADE")!).ignoresSafeArea()
            
            VStack(spacing: 0) {
                Image("notification_background")
                    .resizable()
                    .aspectRatio(contentMode: .fit)
                    .ignoresSafeArea()
                
                Spacer()
            }
            
            VStack(spacing: 80) {

                Image("app_icon")
                    .resizable()
                    .aspectRatio(contentMode: .fill)
                    .frame(width: 160, height: 160)
                    .padding(.top, 48)
                
                Text("Please wait while we prepare your experience.")
                        .frame(maxWidth: .infinity)
                        .fixedSize(horizontal: false, vertical: true)
                        .font(.title)
                        .foregroundColor(.black)
                        .fontWeight(.bold)
                        .multilineTextAlignment(.center)
                        .padding(.horizontal, 24)
                    
                TimedProgressBar(onComplete: onComplete)
                
                Spacer()
                
            }
            .padding(.horizontal, 24)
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
        VStack {
            ProgressView(value: progress, total: 1.0)
                .progressViewStyle(LinearProgressViewStyle())
                .padding()
                .onAppear {
                    startProgress()
                }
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

