import SwiftUI

struct DashboardBackgroundImage: View {
    var body: some View {
        VStack {
            Image("gday_dashboard_bg_day")
                .resizable()
                .aspectRatio(contentMode: .fit)
                .frame(width: UIScreen.main.bounds.width)
                .opacity(0.8)
            
            Spacer()
        }
        .background(.neutral100)
    }
}
