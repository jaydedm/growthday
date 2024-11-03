import SwiftUI

struct LogoView: View {
    var body: some View {
        Image("gday_logo_outlined")
            .resizable()
            .aspectRatio(contentMode: .fit)
            .frame(width: 60, height: 60)
            .foregroundColor(.orange)
            .padding(.bottom, 20)
    }
}
