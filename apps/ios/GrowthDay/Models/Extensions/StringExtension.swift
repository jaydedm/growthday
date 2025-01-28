import Foundation

extension String {
    func toSnakeCase(from stringFormat: StringFormat) -> String {
        let pattern = "([a-z0-9])([A-Z])"
        let regex = try! NSRegularExpression(pattern: pattern) // swiftlint:disable:this force_try
        let range = NSRange(location: 0, length: self.count)
        let snakeCase = regex.stringByReplacingMatches(
            in: self,
            range: range,
            withTemplate: "$1_$2"
        ).lowercased()

        return snakeCase
    }

    enum StringFormat {
        case snakeCase
        case pascalCase
    }
}
