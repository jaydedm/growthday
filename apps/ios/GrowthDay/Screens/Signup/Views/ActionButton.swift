import SwiftUI

struct ActionButton: View {
    var text: String
    var color: Color
    var syncAction: (() -> Void)? = nil
    var asyncAction: (() async -> Void)? = nil
    var isEnabled: Bool = true
    
    @State private var isPending: Bool = false
    
    var body: some View {
        Button(action: {
            if let syncAction = syncAction {
                syncAction()
            } else if let asyncAction = asyncAction {
                isPending = true
                Task {
                    await asyncAction()
                    isPending = false
                }
            }
        }) {
            HStack {
                if isPending {
                    ProgressView()
                } else {
                    Text(text)
                }
            }
            .foregroundColor(.white)
            .fontWeight(.semibold)
            .frame(maxWidth: .infinity)
            .padding()
            .background(isPending || !isEnabled ? Color.gray : color)
            .cornerRadius(30)
        }
        .padding(.bottom, 24)
        .disabled(isPending || !isEnabled)
        .transition(.opacity)
    }
}
