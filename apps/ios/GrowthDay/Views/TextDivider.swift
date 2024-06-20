import SwiftUI

struct TextDivider: View {
    var text: String
    
    var body: some View {
        HStack {
            Spacer()
            VStack {
                Divider()
            }
            Spacer()
                .frame(width: 10)
            Text(text)
                .foregroundColor(.gray)
                .font(.body)
            Spacer()
                .frame(width: 10)
            VStack {
                Divider()
            }
            Spacer()
        }
        .frame(maxWidth: .infinity)
        .padding()
    }
}

#Preview {
    TextDivider(text: "OR")
}
