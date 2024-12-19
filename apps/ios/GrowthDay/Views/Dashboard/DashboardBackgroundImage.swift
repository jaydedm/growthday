import SwiftUI

struct DashboardBackgroundImage: View {
    @Binding var backgroundOpacity: Double
    
    var body: some View {
        VStack {
            Image("gday_dashboard_bg_day")
                .resizable()
                .frame(width: UIScreen.main.bounds.width, height: UIDevice.isIPad ? 280 : nil)
                .aspectRatio(contentMode: UIDevice.isIPad ? .fill : .fit)
                .opacity(0.8)
                .overlay(
                    LinearGradient(
                        gradient: Gradient(stops: [
                            .init(color: Color.black.opacity(1), location: 0.0),
                            .init(color: Color.black.opacity(1), location: 0.85),
                            .init(color: Color.black.opacity(0), location: 1.0)
                        ]),
                        startPoint: .top,
                        endPoint: .bottom
                    )
                    .frame(height: 32)
                    .offset(y: 32),
                    alignment: .bottom
                )
                .mask(
                    LinearGradient(
                        gradient: Gradient(stops: [
                            .init(color: Color.black.opacity(1), location: 0.0),
                            .init(color: Color.black.opacity(1), location: 0.85),
                            .init(color: Color.black.opacity(0), location: 1.0)
                        ]),
                        startPoint: .top,
                        endPoint: .bottom
                    )
                )
            
            Spacer()
        }
        .background(.appBackground)
        .opacity(backgroundOpacity)
    }
}
