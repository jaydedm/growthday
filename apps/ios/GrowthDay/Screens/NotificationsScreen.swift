import SwiftUI

struct NotificationsScreen: View {
    @Environment(HomeNavigation.self) var homeNavigation
    
    var body: some View {
        VStack {        
            Text("Notification Center")
                .typography(.heading2)
        }
    }
}

#Preview {
    NotificationsScreen().environment(HomeNavigation())
}
