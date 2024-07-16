import SwiftUI

struct LifeScoresProgressView: View {
    @State private var progress = 0.73
    var body: some View {
        HStack {
            ZStack {
                Circle()
                    .stroke(Color.black.opacity(0.12), style: StrokeStyle(lineWidth: 4, lineCap: .round))
                    .rotationEffect(.degrees(-90))
                Circle()
                    .trim(from: 0.0, to: progress)
                    .stroke(Color.blue, style: StrokeStyle(lineWidth: 4, lineCap: .round))
                    .rotationEffect(.degrees(-90))
                Text("\(Int(progress * 100))%")
                    .typography(.subHeading1)
                    .foregroundStyle(.blue)
            }
            .frame(width: 72, height: 72)
            .padding([.leading, .trailing], 12)
            
            VStack(alignment: .leading) {
                Text("PAST 30 DAYS")
                    .typography(.overline)
                    .foregroundStyle(.textSecondary)
                Text("1 Score")
                    .typography(.heading5)
                    .foregroundStyle(.textPrimary)
                
                HStack(alignment: .center) {
                    Text("View History")
                        .typography(.body)
                        .foregroundStyle(.textPrimary)
                    Image(systemName: "chevron.right")
                        .resizable()
                        .frame(width: 5, height: 8)
                        .fontWeight(.light)
                        .tint(.textPrimary)
                }
            }
            Spacer()
        }
    }
}
