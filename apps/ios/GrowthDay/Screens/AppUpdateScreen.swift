import SwiftUI

struct AppUpdateScreen: View {
    var body: some View {
        ZStack {
            VStack(spacing: 16) {
                Spacer()
                
                 Image("app_icon")
                    .resizable()
                    .scaledToFit()
                    .frame(width: 120, height: 120)
                
                Text("🚀 GrowthDay Update is Here!")
                    .typography(.heading3)
                    .fontWeight(.bold)
                    .multilineTextAlignment(.center)
                    .foregroundColor(.black)
                
                Text("A new version is available with exciting improvements. To continue using GrowthDay and enjoy the best experience, please update now.")
                    .typography(.heading6)
                    .multilineTextAlignment(.center)
                    .foregroundColor(.black)
                
                Text("🔷 New features, improvements, and fixes!")
                    .typography(.heading6)
                    .foregroundColor(.black)
                
                Button(action: {
                    if let url = URL(string: "itms-apps://itunes.apple.com/app/id1543291315") {
                        UIApplication.shared.open(url)
                    }
                }) {
                    Text("Update Now")
                }
                .buttonStyle(.primary)
                .padding(.top, 16)
                
                Spacer()
            }
            .padding(.horizontal, 24)
            .frame(maxWidth: 700)

        }
        .frame(width: UIScreen.main.bounds.width)
        .background {
            Color(UIColor(hexString: "#FEE9D8")!).ignoresSafeArea()
            
            VStack(spacing: 0) {
                Image("update-app-background")
                    .resizable()
                    .aspectRatio(contentMode: .fit)
                    .ignoresSafeArea()
                
                Spacer()
            }
        }
    }
    
}

struct AppUpdateScreen_Previews: PreviewProvider {
    static var previews: some View {
        AppUpdateScreen()
    }
}
