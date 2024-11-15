import SwiftUI


struct UtlraBadgeView: View {
    var body: some View {
        Text("ULTRA")
            .font(.caption)
            .fontWeight(.bold)
            .padding(.horizontal, 4)
            .padding(.vertical, 2)
            .background(Color.black)
            .foregroundColor(.white)
            .cornerRadius(4)
    }
}

struct CHPCBadgeView: View {
    var body: some View {
        Text("CHPC")
            .font(.caption)
            .fontWeight(.bold)
            .padding(.horizontal, 4)
            .padding(.vertical, 2)
            .background(Color.red)
            .foregroundColor(.white)
            .cornerRadius(4)
    }
}


struct TeamBadgeView: View {
    var body: some View {
        Text("Team")
            .font(.caption)
            .fontWeight(.bold)
            .padding(.horizontal, 4)
            .padding(.vertical, 2)
            .background(.dailyFireDarkOrange)
            .foregroundColor(.white)
            .cornerRadius(4)
    }
}
