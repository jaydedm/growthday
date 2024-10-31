import SwiftUI
import Charts

struct LifeScoreChart: View {
    @Binding var data: [ChartData]
    
    var body: some View {
        Chart {
            ForEach(data, id: \.date) { item in
                LineMark(
                    x: .value("Date", item.date),
                    y: .value("Lifescore", item.score)
                )
                .interpolationMethod(.linear)
                .foregroundStyle(.blue)
                
                
                AreaMark(
                    x: .value("Date", item.date),
                    y: .value("Lifescore", item.score)
                )
                .interpolationMethod(.linear)
                .foregroundStyle(
                    LinearGradient(colors: [Color.blue.opacity(0.25), Color.blue.opacity(0)],
                                   startPoint: .top, endPoint: .bottom
                                  )
                )
                
                if data.count == 1 {
                    PointMark(
                        x: .value("Date", item.date),
                        y: .value("Lifescore", item.score)
                    )
                    .foregroundStyle(.blue)
                }
            }
        }
        .chartXAxis {
            AxisMarks(values: .automatic) { value in
                if let dateValue = value.as(Date.self) {
                    AxisGridLine()
                    AxisValueLabel {
                        Text(dateValue, format: Date.FormatStyle().day().month(.abbreviated))
                    }
                }
            }
            
        }
        .chartYAxis {
            AxisMarks(
                position: .leading,
                values: .automatic(desiredCount: 3)
            )
        }
    }
}

struct ChartData {
    var date: Date
    var score: Int
}
