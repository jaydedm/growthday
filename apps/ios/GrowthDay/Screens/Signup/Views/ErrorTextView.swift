import SwiftUI

struct ErrorTextView: View {
    var errorMessage: String

    var body: some View {
        Text(errorMessage)
            .font(.body)
            .foregroundColor(.red)
            .padding(.bottom, 8)
    }
}
