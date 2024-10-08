import SwiftUI

struct DailyInCallHeader: View {
    var isSpotLightViewPresented: Binding<Bool>
    var isParticipantListPresented: Binding<Bool>
    @Environment(DailyCallViewModel.self) private var model
    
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
                        isParticipantListPresented.wrappedValue = true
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
                    Button(action: {
                        isSpotLightViewPresented.wrappedValue = true
                    }) {
                        Image(systemName: "square.split.1x2")
                            .font(.system(size: 24))
                            .foregroundColor(.gray)
                    }
                    Button(action: {
                        isSpotLightViewPresented.wrappedValue = false
                    }) {
                        Image(systemName: "square.grid.2x2.fill")
                            .font(.system(size: 24))
                            .foregroundColor(.gray)
                    }
                }
            }
            .padding(.horizontal, 16)
            .background(.neutral50)
            
    }
}
