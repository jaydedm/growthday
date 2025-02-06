import Foundation

struct Validators {
    static func validateEmail(_ email: String) -> Bool {
        let emailRegEx = #"^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$"#

        let emailPred = NSPredicate(format: "SELF MATCHES %@", emailRegEx)
        return emailPred.evaluate(with: email)
    }

    static func validatePassword(_ password: String) -> Bool {
        let passwordRegex = #"^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[!@#$%^&*()_+\-=\[\]{}|;:'",.<>\/?]).{8,}$"#

        let passwordPred = NSPredicate(format: "SELF MATCHES %@", passwordRegex)
        return passwordPred.evaluate(with: password)
    }

    static func validateZipcode(_ zipcode: String) -> Bool {
        let zipcodeRegex = "^[a-zA-Z0-9\\s-]+$"

        let zipcodePred = NSPredicate(format: "SELF MATCHES %@", zipcodeRegex)
        return zipcodePred.evaluate(with: zipcode)
    }

    static func validatePhoneNumber(_ phoneNumber: String) -> Bool {
        let phoneRegex = #"^\+?[1-9]\d{1,14}$"#

        let phonePred = NSPredicate(format: "SELF MATCHES %@", phoneRegex)
        return phonePred.evaluate(with: phoneNumber)
    }

    static func validateTimezone(_ timezone: String) -> Bool {
        return !timezone.isEmpty
    }

    static func validateDisplayName(_ name: String) -> Bool {
        let trimmedName = name.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmedName.isEmpty else {
            return false
        }
        let regex = "^(?=.{3,50}$)[a-zA-Z1-9]+(?:[ -_'][a-zA-Z1-9]+)*$"
        
        let nameTest = NSPredicate(format: "SELF MATCHES %@", regex)
        return nameTest.evaluate(with: trimmedName)
    }
}
