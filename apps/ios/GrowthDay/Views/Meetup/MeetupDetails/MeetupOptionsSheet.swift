import SwiftUI

struct MeetupOptionsSheet: View {
    @Environment(MeetupViewModel.self) var viewModel

    var body: some View {
        VStack (spacing: 16) {
            MeetupGuidelinesView()

            if viewModel.meetupRSPV != nil {
                Button(action: {
                    Task{
                        await viewModel.deleteMeetupRSVP()
                    }
                }){
                    HStack {
                        Image(systemName: "xmark")
                            .foregroundStyle(.red)
                        
                        Text("Cancel RSVP")
                            .foregroundStyle(.red)
                    }
                    .frame(maxWidth: .infinity)
                    .typography(.button)
                    .foregroundStyle(.textPrimary)
                    .padding()
                    .background(.neutral50)
                    .cornerRadius(10)
                }

            }
        }
        .padding()
        .presentationDetents([.fraction(0.3)])
        .presentationDragIndicator(.visible)
    }
}

