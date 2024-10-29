import SwiftUI

struct EventOptionsSheet: View {
    @Environment(EventViewModel.self) var viewModel

    var body: some View {
        VStack (spacing: 16) {
            if viewModel.eventRSPV != nil {
                Button(action: {
                    Task{
                        await viewModel.deleteEventRsvp()
                        viewModel.isOptionsModalPresented = false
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

