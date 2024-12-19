import SwiftUI

extension Toolbars {
    @ToolbarContentBuilder
    static func dashboardToolbar(fullName: String?, isShowingBrendonAI: Binding<Bool>) -> some ToolbarContent {
        ToolbarItem(placement: .navigationBarLeading) {
            var name: String {
                let nameFormatter = PersonNameComponentsFormatter()
                let name = nameFormatter.personNameComponents(from: fullName ?? "")
                return name?.givenName ?? "Striver"
            }
            
            let dayPart = Calendar.dayPart()
            let greeting = "Good \(dayPart)"
            
            NavigationLink {
                UserProfileView()
            } label: {
                HStack {
                    Image("gday_logo_outlined")
                        .resizable()
                        .frame(width: UIDevice.isIPad ? 40 : 24, height: UIDevice.isIPad ? 40 : 24)
                        .padding(.leading, 4)
                        .padding(.trailing, 2)
                    
                    Text("\(greeting), \(name)!")
                }.foregroundColor(.textPrimary)
            }
        }
        
        ToolbarItem(placement: .navigationBarTrailing) {
            HStack {
                Button( action: { isShowingBrendonAI.wrappedValue = true }) {
                    SwiftUI.Image("BrendonAI")
                        .resizable()
                        .aspectRatio(contentMode: .fit)
                        .frame( height: UIDevice.isIPad ? 40 : 24)
                }
                .locked([.mastery], for: .brendonAI)
                .foregroundColor(.textPrimary)
                .fullScreenCover(isPresented: isShowingBrendonAI) { BrendonAIWebView() }
                
//                NavigationLink {
//                    NotificationsScreen()
//                } label: {
//                    Image(systemName: "bell")
//                        .fontWeight(.thin)
//                        .frame(width: 24, height: 24)
//                        .foregroundStyle(.textPrimary)
//                }
            }
        }
    }
}
