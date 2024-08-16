import SwiftUI

struct FeedbackDescriptionEditor: View {
    @Binding var text: String
    var placeholder: String
    var minHeight: CGFloat = 112
    var maxHeight: CGFloat = 140
    
    var body: some View {
        ZStack(alignment: .leading) {
            TextEditor(text: $text)
                .typography(.body)
                .foregroundStyle(.textSecondary)
                .padding(8)
                .scrollContentBackground(.hidden)
                .background(.neutral50)
                .frame(minHeight: minHeight, maxHeight: maxHeight)
                .fixedSize(horizontal: false, vertical: true)
                .overlay(
                    RoundedRectangle(cornerRadius: 6)
                        .stroke(Color.gray.opacity(0.3), lineWidth: 1)
                )
            
            if text.isEmpty {
                VStack {
                    Text(placeholder)
                        .typography(.body)
                        .foregroundStyle(.textSecondary)
                        .padding(.top, 16)
                        .padding(.leading, 10)
                        .opacity(0.4)
                    Spacer()
                }
            }
        }
    }
}
