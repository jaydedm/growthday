import SwiftUI
import Charts

    struct DailyLifeScoresView: View {
    @State private var isTakingLifeScoreAssessment = false
    @State var data: [ChartData] = (0...90).map {
        ChartData.init(
            date: Date(timeIntervalSinceNow: TimeInterval($0).days),
            score: Int.random(in: 30...90)
        )
    }
    
    var body: some View {
        ZStack {
            ScrollView {
                Spacer(minLength: 24)
                NavigationLink {
                    LifeScoresHistoryScreen()
                } label: { LifeScoresProgressView() }
               Spacer(minLength: 32)
                LifeScoreChart(data: $data)
                    .padding([.leading, .trailing], 12)
                    .frame(minHeight: 160)
            }.padding([.leading, .trailing], 16)
            
            VStack {
                Spacer()
                Button("Take Assessment") {
                    isTakingLifeScoreAssessment = true
                }
                .buttonStyle(.primary)
            }
            .padding([.leading, .trailing], 16)
            .padding(.bottom, 12)
        }.fullScreenCover(isPresented: $isTakingLifeScoreAssessment) {
            LifeScoresAssessmentView(isAssessmentVisible: $isTakingLifeScoreAssessment, isAssessmentDaily: true).padding([.leading, .trailing], 48)
        }
    }
}

struct DailyLifeScoresViewProvider: PreviewProvider {
    static var previews: some View {
        NavigationStack {
            DailyLifeScoresView()
        }
    }
}

struct ChartData {
    var date: Date
    var score: Int
}

struct LifeScoreChart: View {
    @Binding var data: [ChartData]
    
    var body: some View {
        Chart {
            ForEach(data, id: \.date) { item in
                LineMark(
                    x: .value("Date", item.date),
                    y: .value("Lifescore", item.score)
                ).interpolationMethod(.catmullRom).foregroundStyle(.blue)
                AreaMark(
                    x: .value("Date", item.date),
                    y: .value("Lifescore", item.score)
                ).interpolationMethod(.catmullRom).foregroundStyle(LinearGradient(colors: [Color.blue.opacity(0.25), Color.blue.opacity(0)], startPoint: .top, endPoint: .bottom))
            }
        }
        .chartXAxis {
            AxisMarks(
                values: .automatic(desiredCount: 3),
                stroke: StrokeStyle(lineWidth: 0)
            )
        }
        .chartYAxis {
            AxisMarks(
                position: .leading,
                values: .automatic(desiredCount: 3)
            )
        }
    }
}
