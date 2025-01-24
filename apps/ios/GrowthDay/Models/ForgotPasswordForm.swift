import SwiftUI

@Observable 
class ForgotPasswordForm {
    var email = ""
    var code = ""
    var oldPassword = ""
    var newPassword = ""
    var confirmNewPassword = ""
    var errorMessage = ""
    var hasError = false
    
    func validateNewPassword() {
        if !Validators.validatePassword(newPassword) {
            withAnimation { hasError = true }
            errorMessage = "Passwords field is empty"
            return
        }
        
        if (newPassword != confirmNewPassword) {
            withAnimation { hasError = true }
            errorMessage = "Passwords do not match"
        }
    }
    
    func validateUpdatePassword() {
        if !Validators.validatePassword(oldPassword) {
            withAnimation { hasError = true }
            errorMessage = "Current password must have at least 8 characters. Choose a mixture of upper and lower case letters, numbers, and symbols."
            return
        }
        
        if !Validators.validatePassword(newPassword) {
            withAnimation { hasError = true }
            errorMessage = "New password must have at least 8 characters. Choose a mixture of upper and lower case letters, numbers, and symbols."
            return
        }
        
        if (newPassword != confirmNewPassword) {
            withAnimation { hasError = true }
            errorMessage = "Passwords do not match"
        }
    }
    
    func validateEmail() -> Bool{
        if !Validators.validateEmail(email) {
            withAnimation { hasError = true }
            errorMessage = "Please enter a valid email address"
            return false
        }
        return true
    }
    
    func resetValidations() {
        withAnimation { hasError = false }
        errorMessage = ""
    }
}
