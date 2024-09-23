import Foundation
import SwiftUI

struct DashboardCardView<Content: View>: View {
    @ViewBuilder let content: () -> Content
    
    var body: some View {
        HStack {
            content()
                .padding(12)
        }
        .frame(minHeight: 104)
        .background(
            LinearGradient(
                gradient: Gradient(colors: [.neutral200, .neutral100]),
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            )
        )
        .cornerRadius(12)
    }
}
