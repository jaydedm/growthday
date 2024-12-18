import SwiftUI

struct ChecklistSnackbar: View {
    let title: String?
    @Environment(\.colorScheme) var colorScheme

    var body: some View {
        HStack(spacing: 8) {
            ZStack {
                Circle()
                    .fill(.green)
                    .frame(width: 20, height: 20)
                Image(systemName: "checkmark")
                    .resizable()
                    .frame(width: 12, height: 12)
                    .foregroundStyle(.white)
            }
            
            if let title {
                Text(title)
                .font(.system(size: 16, weight: .medium))
                .foregroundColor(colorScheme == .dark ? Color.black : Color.white)
                .padding(.trailing, 4)
            }
        }
        .padding(.horizontal, 16)
        .frame(height: 40)
        .background(.neutral800)
        .cornerRadius(30.0)
        .shadow(color: Color.black.opacity(0.2), radius: 10, x: 0, y: 4)
    }
}
