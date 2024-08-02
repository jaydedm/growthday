import SwiftUI

extension Toolbars {
    @ToolbarContentBuilder
    static func lifeScoresHistoryToolbar(_ title: String? = nil, period: Binding<LifeScoresPeriods>, dismiss: DismissAction) -> some ToolbarContent {
        self.backButton(dismiss: dismiss)
        
        self.title(content: "History")
        
        ToolbarItem(placement: .topBarTrailing) {
            Menu {
                Picker("Time Period", selection: period, content: {
                    ForEach(LifeScoresPeriods.allCases, id: \.self) {
                        Text($0.text)
                            .tag($0)
                    }
                })
            } label: {
                ZStack {
                    RoundedRectangle(cornerRadius: 8)
                        .strokeBorder()
                        .foregroundStyle(.neutral400)
                    HStack {
                        Text(period.wrappedValue.text)
                            .typography(.bodySmall)
                            .foregroundStyle(.textPrimary)
                        Image(systemName: "chevron.down")
                            .resizable()
                            .tint(.textPrimary)
                            .frame(width: 10, height: 5)
                    }
                    .padding([.leading, .trailing], 12)
                    .padding([.bottom, .top], 8)
                }
            }
        }
    }
}
