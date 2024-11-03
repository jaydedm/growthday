import SwiftUI

struct AlreadyHaveAccountView: View {
    @State private var isEmailLoginPresented = false
    var parentId: String

    var body: some View {
        HStack {
            Text("Already have an account?")
                .font(.footnote)
                .foregroundColor(.white)

            Button(
                action: handleEmailSignin,
                label: {
                    Text("Log in")
                        .font(.footnote)
                        .fontWeight(.semibold)
                        .foregroundColor(.blue)
                }
            )
            .navigationDestination(
                isPresented: $isEmailLoginPresented,
                destination: { EmailLoginScreen() }
            )
        }
        .padding(.bottom, 5)
        .multilineTextAlignment(.center)
    }

    private func handleEmailSignin() {
        Analytics.track(
            event: Click(
                id: Identifiers.Screens.SignUp.emailSignInButton,
                type: .text,
                parentId: parentId,
                name: "Log in"
            ))

        isEmailLoginPresented = true
    }
}

#Preview {
    AlreadyHaveAccountView(parentId: "test")
}
