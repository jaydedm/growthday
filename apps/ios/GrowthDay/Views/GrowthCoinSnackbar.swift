import SwiftUI

struct GrowthCoinSnackbar: View {
    let title: String
    let coinCount: Int

    var body: some View {
        HStack(spacing: 8) {
            Text(title)
                .font(.system(size: 16, weight: .medium))
                .foregroundColor(.white)
                .padding(.trailing, 4)
            if coinCount > 0{
                Image("growthcoin")
                    .resizable()
                    .frame(width: 20, height: 20)
            }
            if coinCount > 0{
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

struct GrowthCoinSnackbar_Previews: PreviewProvider {
    static var previews: some View {
        GrowthCoinSnackbar(title: "Journal Submitted", coinCount: 1)
            .previewLayout(.sizeThatFits)
            .padding()
    }
}
