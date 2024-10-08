struct AnimationUtils {
    static func linearInterpolation(input: Double, inputRange: (Double, Double), outputRange: (Double, Double)) -> Double {
        let (x1, x2) = inputRange
        let (y1, y2) = outputRange
        let inputDifference = x2 - x1
        let outputDifference = y2 - y1
        let inputPosition = (input - x1) / inputDifference
        return y1 + (inputPosition * outputDifference)
    }
}
