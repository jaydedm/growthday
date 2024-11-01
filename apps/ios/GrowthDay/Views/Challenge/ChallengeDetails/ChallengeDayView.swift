import SwiftUI


struct ChallengeDayView: View {
    var dayIndex: Int
    var day: ChallengeDay
    var dayProgress: ChallengeDayProgress?
    
    var body: some View {
        ScrollView(showsIndicators: false){
            VStack(spacing: 16) {
                ForEach(day.tasks.indices, id: \.self) { index in
                    let task = day.tasks[index]
                    
                    RestrictChallengeTask(
                        dayProgress: dayProgress,
                        dayIndex: dayIndex,
                        taskIndex: index,
                        content: AnyView( 
                            ChallengeTaskView(
                                challengeTask: task,
                                taskIndex: index,
                                day: day,
                                taskProgress: dayProgress?.children?.first(where: { $0?.entityId == task.id }) ?? nil
                            )
                        )
                    )
                    
                    Divider()
                }
            }}
    }
}
