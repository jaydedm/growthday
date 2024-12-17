import SwiftUI
import Lottie

struct ProgressScreen: View {
    var body: some View {
        VStack {
            Spacer()
            
            LottieView(animation: .named("logoAnimation"))
                .playing(loopMode: .loop)
                .frame(width: 96, height: 96)
            
            Spacer()
        }
        .frame(maxWidth: .infinity)
        .ignoresSafeArea()
        .background(.neutral50)
        .toolbar(.hidden)
    }
}

#Preview {
    ProgressScreen()
}

