import SwiftUI

struct TitleView: View {
    let title: String
    let subtitle: String?
    let color: Color
    
    init(title: String, subtitle: String? = nil, color: Color = .white) {
        self.title = title
        self.subtitle = subtitle
        self.color = color
    }
    
    var body: some View {
        VStack(spacing: 8) {
            Text(title)
                .font(.title)
                .foregroundColor(color)
                .fontWeight(.bold)
                .multilineTextAlignment(.center)
                .padding(.horizontal, 24)
            
            if let subtitle = subtitle, !subtitle.isEmpty {
                Text(subtitle)
                    .font(.subheadline)
                    .multilineTextAlignment(.center)
                    .foregroundColor(color)
                    .padding(.bottom, 32)
            }
        }
    }
}

#Preview {
    TitleView(title: "Welcome to the App", subtitle: "This is a sample subtitle.")
}
