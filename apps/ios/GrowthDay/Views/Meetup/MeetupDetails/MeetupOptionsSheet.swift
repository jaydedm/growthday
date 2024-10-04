import SwiftUI

struct MeetupOptionsSheet: View {
    @State private var viewModel = MeetupViewModel()

    var body: some View {
        VStack {
            
        }
        .presentationDetents([.fraction(0.3)])
        .presentationDragIndicator(.visible)
    }
}

