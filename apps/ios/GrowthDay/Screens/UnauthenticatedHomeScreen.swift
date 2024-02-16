import Foundation
import SwiftUI

struct UnAuthenticatedHomeScreen: View {
     var body: some View {
        NavigationStack {
            VStack {
                Spacer()
                
                Button(action: {}) {
                    Text("Pick Your Plan")
                }
                .buttonStyle(.primary)
                .accessibilityIdentifier(TestID.Buttons.landingPageSignUpButton)
                
                Button(action: {}) {
                    HStack {
                        Text("Sign In")
                    }
                }
                .buttonStyle(.ghost)
                .accessibilityIdentifier(TestID.Buttons.landingPageSignInButton)
            }.padding([.leading, .trailing], 24)
        }
    }
}

#Preview {
    UnAuthenticatedHomeScreen()
}
