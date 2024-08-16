import SwiftUI

struct GrowthCoinSnackbarView: View {
    let title: String?
    let coinCount: Int?
    
    var body: some View {
        HStack(spacing: 8) {
            if let title {
                Text(title)
                    .font(.system(size: 16, weight: .medium))
                    .foregroundColor(.white)
                    .padding(.trailing, 4)
            }
            
            Image("growthcoin")
                .resizable()
                .frame(width: 20, height: 20)
            
            if let coinCount {
                Text("+\(coinCount)")
                    .font(.system(size: 16, weight: .medium))
                    .foregroundColor(.white)
            }
        }
        .padding(.vertical, 8)
        .padding(.horizontal, 16)
        .frame(height: 60)
        .background(Color.black.opacity(0.9))
        .cornerRadius(30.0)
        .shadow(color: Color.black.opacity(0.2), radius: 10, x: 0, y: 4)
    }

}

struct GrowthCoinSnackbarView_Previews: PreviewProvider {
    static var previews: some View {
        GrowthCoinSnackbarView(title: "Journal Submitted", coinCount: 1)
            .previewLayout(.sizeThatFits)
            .padding()
    }
}
