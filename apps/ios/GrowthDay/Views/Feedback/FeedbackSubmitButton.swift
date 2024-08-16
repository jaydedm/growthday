import SwiftUI

struct FeedbackSubmitButton: View {
    var isSubmitting: Bool
    var isDisabled: Bool
    var action: () -> Void

    var body: some View {
        Button(action: {
            action()
        }) {
            if isSubmitting {
                ProgressView()
                    .progressViewStyle(CircularProgressViewStyle())
                    .frame(maxWidth: .infinity)
            } else {
                Text("Submit")
                    .frame(maxWidth: .infinity)
            }
        }
        .buttonStyle(.primary, isDisabled: isDisabled || isSubmitting)
    }
}
