import SwiftUI

struct MeetupOptionsSheet: View {
    @State private var viewModel = MeetupViewModel()

    var body: some View {
        VStack {
            MeetupGuidelinesView()

            if viewModel.meetupRSPV != nil {
                Button(action: {
                    Task{
                        await viewModel.deleteMeetupRSVP()
                    }
                }){
                    Text("Cancel RSVP")
                        .foregroundStyle(.red)

                }
                .padding()

            }
        }
        .presentationDetents([.fraction(0.3)])
        .presentationDragIndicator(.visible)
    }
}

