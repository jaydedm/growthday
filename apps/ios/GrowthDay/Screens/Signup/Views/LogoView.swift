import SwiftUI

struct LogoView: View {
    @State private var rotation: Double = 0
    
    var body: some View {
        Image("gday_logo_outlined")
            .resizable()
            .aspectRatio(contentMode: .fit)
            .frame(width: 60, height: 60)
            .foregroundColor(.orange)
            .padding(.bottom, 20)
            .rotationEffect(.degrees(rotation))
            .onAppear {
                if AppEnvironment.load() == .dev {
                    withAnimation(.linear(duration: 5).repeatForever(autoreverses: false)) {
                        rotation = 360
                    }
                }
            }
    }
}
