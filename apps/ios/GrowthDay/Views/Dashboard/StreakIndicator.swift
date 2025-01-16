import SwiftUI

struct StreakIndicator: View {
    @Binding var status: StreakIndicatorStatus?
    @State var dots = 0
    
    private let dotSpacing = 6.0
    private let dotHeight = 3.0
    
    var body: some View {
        GeometryReader { geometry in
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
                
                VStack(spacing: dotSpacing) {
                    ForEach(0..<dots, id: \.self) { _ in
                        Rectangle()
                            .frame(width: 1, height: dotHeight)
                            .foregroundColor(Color.gray)
                    }
                }
                .frame(width: 1)
                .onAppear {
                    refreshDots(height: geometry.size.height)
                }
                .onChange(of: geometry.size.height, {
                    refreshDots(height: geometry.size.height)
                })
                
                Spacer(minLength: 0)
            }
            .padding(.top, 8)
        }
    }
    
    private func refreshDots(height: Double) {
        let heightMinusCheckmark = height - 26
        let calculatedDots = heightMinusCheckmark / (dotHeight + dotSpacing)
        
        withAnimation {
            dots = max(0, Int(calculatedDots))
        }
    }
}


