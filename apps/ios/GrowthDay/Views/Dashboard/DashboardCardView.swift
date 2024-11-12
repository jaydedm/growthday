import Foundation
import SwiftUI

struct DashboardCardView<Content: View>: View {
    @ViewBuilder let content: () -> Content
    
    var body: some View {
        HStack {
            content()
                .padding(12)
        }
        .background(
            LinearGradient(
                gradient: Gradient(colors: [.dashboardCardDark, .dashboardCardLight]),
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            )
        )
        .cornerRadius(12)
    }
}
