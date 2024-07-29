import SwiftUI

struct WholeLifesScoreView: View {
    @State private var isTakingLifeScoreAssessment = false
    
    var body: some View {
        ZStack {
            ScrollView {
                Spacer(minLength: 24)
                NavigationLink(destination: { LifeScoresHistoryScreen() }) {
//                    LifeScoresProgressView(progress: 54, heading: "PAST 6 MONTHS", numberOfScores: 40)
                }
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
            LifeScoresAssessmentView(isAssessmentDaily: false)
                .padding([.leading, .trailing], 48)
        }
    }
}
