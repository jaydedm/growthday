import SwiftUI

struct StreakIndicator: View {
    var dots: Int = 0
    @Binding var status: StreakIndicatorStatus?
    
    var body: some View {
        VStack {
            Circle()
                .stroke(status == .inComplete ? .neutral600 : .dailyFireDarkOrange, lineWidth: 2)
                .fill(.dailyFireDarkOrange)
                .frame(width: 18, height: 18)
                .overlay {
                    if status == .complete {
                        Image(systemName: "checkmark")
                            .resizable()
                            .frame(width: 8, height: 8)
                            .fontWeight(.bold)
                            .foregroundColor(.white)
                    } else {
                        Circle()
                            .fill(.neutral50)
                    }
                }

            VStack(spacing: 6) {
                ForEach(0..<dots, id: \.self) { _ in
                    Rectangle()
                        .frame(width: 1, height: 3)
                        .foregroundColor(Color.gray)
                }
            }
            .frame(width: 1)
            
            Spacer()
        }
        .padding(.top, 8)
    }
}


