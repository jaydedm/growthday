import Foundation
import SwiftUI

struct UnauthenticatedStack: View {
    var body: some View {
        NavigationStack {
            SignUpScreen()
        }
    }
}

// Preview
#Preview {
    UnauthenticatedStack()
}
