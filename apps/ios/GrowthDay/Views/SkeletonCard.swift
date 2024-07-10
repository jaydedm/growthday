import SwiftUI

struct SkeletonCardView: View {
    let primaryColor = Color(.init(gray: 0.9, alpha: 1.0))
    let secondaryColor = Color(.init(gray: 0.8, alpha: 1.0))
    
    var body: some View {
        HStack(alignment: .top, spacing: 16) {
            SkeletonView(color: secondaryColor)
                .frame(width: 116, height: 60)
                .cornerRadius(8)

            VStack(alignment: .leading, spacing: 6) {
                SkeletonView(color: secondaryColor)
                    .frame(height: 20)
                    .cornerRadius(4)
                
                SkeletonView(color: primaryColor)
                    .frame(height: 20)
                    .cornerRadius(4)
                
                SkeletonView(color: primaryColor)
                    .frame(width: 94, height: 15)
                    .cornerRadius(4)
            }
        }
    }
}

struct SkeletonImageView: View {
    let secondaryColor = Color(.init(gray: 0.8, alpha: 1.0))
    
    var body: some View {
        SkeletonView(color: secondaryColor)
            .frame(width: 114, height: 60)
            .cornerRadius(8)
    }
}

struct SkeletonView: View {
    let color: Color
    @State private var opacity: Double = 1

    var body: some View {
        color
            .opacity(opacity)
            .onAppear {
                let baseAnimation = Animation.easeInOut(duration: 0.75)
                withAnimation(baseAnimation.repeatForever(autoreverses: true)) {
                    opacity = 0.3
                }
            }
    }
}

#Preview {
    SkeletonCardView()
}
