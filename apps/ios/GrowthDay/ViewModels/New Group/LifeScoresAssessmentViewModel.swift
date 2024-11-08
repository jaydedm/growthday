import Foundation
import Amplify

@Observable 
class LifeScoresAssessmentViewModel {
    func createLifeScore(from responses: [AssessmentPrompt: Int], parentId: String?) async {
        let isDaily = responses.keys.contains(where: { $0 == .clarity })
        
        if isDaily {
            let newLifeScore = DailyLifescore(
                clarityScore: responses[.clarity]!,
                energyScore: responses[.energy]!,
                necessityScore: responses[.necessity]!,
                productivityScore: responses[.productivity]!,
                influenceScore: responses[.influence]!,
                courageScore: responses[.courage]!,
                movementScore: responses[.movement]!,
                moodScore: responses[.mood]!,
                sleepScore: responses[.sleep]!,
                nutritionScore: responses[.nutrition]!,
                averageScorePercentage: getAverageScorePercentage(scores: responses, maxScore: 50),
                createdAt: Temporal.DateTime.now(),
                parentId: parentId
            )
            
            let _ = await GrowthDayAPI.mutate(request: .create(newLifeScore, authMode: .amazonCognitoUserPools))
        } else {
            let newLifeScore = MonthlyLifescore(
                healthScore: responses[.health]!,
                mentalAndEmotionalScore: responses[.mentalAndEmotional]!,
                partnerAndLoveScore: responses[.partnerAndLove]!,
                familyScore: responses[.family]!,
                friendScore: responses[.friends]!,
                missionScore: responses[.mission]!,
                experienceScore: responses[.experience]!,
                spiritScore: responses[.spirit]!,
                financeScore: responses[.finance]!,
                learningScore: responses[.learning]!,
                averageScorePercentage: getAverageScorePercentage(scores: responses, maxScore: 100),
                createdAt: Temporal.DateTime.now()
            )
            
            let _ = await GrowthDayAPI.mutate(request: .create(newLifeScore, authMode: .amazonCognitoUserPools))
        }
    }
    
    func createGrowthCoins(sourceEvent: GrowthCoinTransactionSourceEvent) async -> GrowthCoinTransaction? {
        let coinTransaction = await GrowthCoinModel.createTransaction(
            coinsAdded: 1,
            source: .lifescore,
            sourceEvent: sourceEvent
        )

        if let coinTransaction {
            return coinTransaction
        }
        
        return nil
    }
    
    private func getAverageScorePercentage(scores: [AssessmentPrompt: Int], maxScore: Int) -> Int {
        let sum = scores.values.reduce(0) { $0 + $1 }
        let average = Double(sum) / Double(maxScore) * 100
        return Int(average)
    }
}


