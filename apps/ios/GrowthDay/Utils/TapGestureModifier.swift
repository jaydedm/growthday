import SwiftUI

struct TapGestureModifier: ViewModifier {
    let isTappable: Bool
    let action: () -> Void
    
    func body(content: Content) -> some View {
        if isTappable {
            content.onTapGesture(perform: action)
        } else {
            content
        }
    }
}
