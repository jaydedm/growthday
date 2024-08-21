import SwiftUI

struct AlertPopupView: View {
    @Binding var alertPopup: AlertPopupModel
    
    var body: some View {
        if let message = alertPopup.message {
            HStack {
                Text(message)
                    .font(.system(size: 16, weight: .medium))
                    .foregroundColor(.white)
                    .padding(.trailing, 4)
            }
            .padding(.horizontal, 16)
            .frame(height: 40)
            .background(alertPopup.isError ? .red : .green)
            .cornerRadius(30.0)
            .shadow(color: Color.black.opacity(0.2), radius: 10, x: 0, y: 4)
        }
    }
}
