import SwiftUI

struct PlayerCurrentTime: View {
    var currentTime: String
    
    var body: some View {
        HStack(spacing: 4) {
            Circle()
                .fill(Color.orange)
                .frame(width: 8, height: 8)
            
            Text(currentTime)
                .foregroundColor(.white)
                .typography(.caption)
        }
        .padding(.horizontal, 12)
        .padding(.vertical, 6)
        .background(Color.black.opacity(0.8))
        .cornerRadius(10)
    }
}
