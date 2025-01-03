import SwiftUI

struct DeepLinkTesterScreen: View {
    @State private var deeplinkPath: String = ""
    @Environment(\.dismiss) private var dismiss
    
    var body: some View {
        VStack(spacing: 20) {
            Spacer()
            
            HStack {
                Text("growthday://")
                    .typography(.body)
                    .padding(.trailing, 4)
                TextField("Enter deeplink path", text: $deeplinkPath)
                    .textInputAutocapitalization(.never)
            }
            .padding()
            .background {
                RoundedRectangle(cornerRadius: 8)
                    .fill(.elevation1)
                    .stroke(.neutral300, lineWidth: 2)
            }
            
            
            Button("Test Deeplink") {
                let fullURL = "growthday://\(deeplinkPath)"
                if let url = URL(string: fullURL) {
                    UIApplication.shared.open(url)
                }
            }
            .buttonStyle(.primary)
            
            Spacer()
        }
        .padding()
        .background(.appBackground)
        .toolbar {
            Toolbars.secondary("Deeplinks", dismiss: { dismiss() })
        }
        .track("Deep Link Tester")
    }
}
