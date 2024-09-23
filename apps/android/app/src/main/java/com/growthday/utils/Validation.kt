package com.growthday.utils

import android.util.Patterns
import com.growthday.models.state.EditSocialMediaBottomSheetType
import org.jetbrains.annotations.NonNls

@NonNls
fun isValidEmail(email: String): Boolean {
    val emailRegex = "^([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})\$"
    return email.matches(emailRegex.toRegex())
}

@NonNls
fun isValidPassword(password: String): Boolean {
    val passwordRegex = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@\$!%*?&])[A-Za-z\\d@\$!%*?&]{8,}\$"
    return password.matches(passwordRegex.toRegex())
}

@NonNls
fun isValidZipCode(zipCode: String): Boolean {
    val zipCodeRegex = "^\\d{5}(?:-\\d{4})?$"
    return zipCode.matches(zipCodeRegex.toRegex())
}

@NonNls
fun isValidFullName(fullName: String): Boolean {
    val fullNameRegex = "^[A-Za-z]+(?:\\s[A-Za-z]+){1,3}$"
    return fullName.matches(fullNameRegex.toRegex())
}


fun isValidSocialInput(type: EditSocialMediaBottomSheetType, input: String): Boolean {
    return when (type) {
        EditSocialMediaBottomSheetType.INSTAGRAM -> input.startsWith("@") && input.length > 1
        EditSocialMediaBottomSheetType.LINKEDIN, EditSocialMediaBottomSheetType.WEBSITE -> {
            Patterns.WEB_URL.matcher(input).matches()
        }
        else -> true
    }
}
