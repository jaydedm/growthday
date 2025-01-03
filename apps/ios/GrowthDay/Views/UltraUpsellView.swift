import SwiftUI

struct UltraUpsellView: View {
    @Environment(\.openURL) private var openUrl
    
    var body: some View {
        VStack {
            UltraLogo()
                .frame(width: 215, height: 30)
            
            Spacer()
            
            Text("Join Brendon Burchard's private group and success accelerator to advance your life and business!")
                .typography(.heading5)
                .multilineTextAlignment(.center)
            
            Spacer()
            
            Image("UltraUpsell")
                .resizable()
                .aspectRatio(contentMode: .fill)
                .frame(height: 160)
                .clipShape(RoundedRectangle(cornerRadius: 8))
            
            Spacer()
            
            Button("Learn More") {
                Analytics.track(
                    event: Click(
                        id: "ultra-learn-more-cta",
                        type: .button,
                        name: "Learn More"
                    )
                )

                openUrl(URL(string: "https://www.growthday.com/ultra")!)
            }
            .buttonStyle(.primary)
        }
        .padding(.vertical, 36)
        .padding(.horizontal, 24)
        .presentationDetents([.medium])
        .presentationDragIndicator(.visible)
        .track("Ultra Upsell")
    }
}
