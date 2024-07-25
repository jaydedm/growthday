import SwiftUI

struct HomeStack: View {
    var body: some View {
        NavigationStack {
            DashboardScreen()
        }
    }
}

#Preview {
    HomeStack().environment(AuthSessionModel())
}
