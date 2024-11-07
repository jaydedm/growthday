import SwiftUI

struct DailyInCallHeader: View {
    @Environment(DailyCallViewModel.self) private var model
    @Binding var isParticipantListPresented: Bool
    var body: some View {
        HStack {
            HStack {
                HStack(spacing: 8) {
                    Image(systemName: "person.2.fill")
                        .typography(.body)
                        .foregroundColor(.textSecondary)
                    
                    Text("\(model.participantsCount)")
                        .typography(.body)
                        .foregroundColor(.textSecondary)
                    
                }
                .onTapGesture {
                    isParticipantListPresented = true
                }
                .padding(.horizontal, 8)
                .frame( height: 40)
                .background(.background)
                .cornerRadius(8)
            }
            
            Spacer()
            
            HStack{
                if model.duration != 0 {
                    TimerView(secondsToStart: model.duration )
                        .typography(.body)
                        .foregroundColor(.textSecondary)
                }
            }
        }
        .padding(.horizontal, 16)
        .background(.neutral50)
        
    }
}
