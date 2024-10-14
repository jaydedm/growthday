import SwiftUI


struct CallOtherParticipantsChip: View {
    var count:Int
    @Environment(DailyCallViewModel.self) private var model

    var body: some View {
        VStack {
            Spacer()
            HStack {
                Spacer()
                
                Text("\(count) Other\(count > 1 ? "s" : "")")
                    .typography(.body)
                    .foregroundColor(.white)
                    .padding(.horizontal, 12)
                    .padding(.vertical, 6)
                    .background(Color.black)
                    .clipShape(Capsule())
            }
            .padding([.bottom, .trailing], 16)
            .onTapGesture {
                model.isParticipantListPresented = true
            }
        }
    }

    
}
