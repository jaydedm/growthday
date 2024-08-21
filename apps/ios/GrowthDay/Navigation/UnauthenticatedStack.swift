import Foundation
import SwiftUI

struct UnauthenticatedStack: View {
    var body: some View {
        NavigationStack() {
            WelcomeScreen()
        }
    }
}
