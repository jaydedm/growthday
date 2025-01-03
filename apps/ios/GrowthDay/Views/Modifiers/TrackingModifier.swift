import SwiftUI
import DatadogRUM

struct ScreenTrackingModifier: ViewModifier {
    let screenName: String
    
    func body(content: Content) -> some View {
        content
            .onAppear {
                Analytics.screen(screenName)
            }
            .trackRUMView(name: screenName)
    }
}

extension View {
    func track(_ screenName: String) -> some View {
        modifier(ScreenTrackingModifier(screenName: screenName))
    }
}
