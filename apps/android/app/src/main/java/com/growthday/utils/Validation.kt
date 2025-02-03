package com.growthday.utils

import com.google.i18n.phonenumbers.PhoneNumberUtil
import com.google.i18n.phonenumbers.Phonenumber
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
    val zipCodeRegex = "^[a-zA-Z0-9\\s-]+$"
    return zipCode.matches(zipCodeRegex.toRegex())
}

@NonNls
fun isValidFullName(fullName: String): Boolean {
    val fullNameRegex = "^(?!['_\\- ])(?=[A-Za-z0-9'_\\- ]{3,15}$)(?!.*['_\\-]{2})[A-Za-z0-9'_\\- ]+(?<!['_\\- ])$"
    return fullName.matches(fullNameRegex.toRegex())
}

@NonNls
fun isValidPhoneNumber(phoneNumber: String, regionCode: String): Boolean {
    return try {
        val phoneUtil = PhoneNumberUtil.getInstance()
        val parsedNumber: Phonenumber.PhoneNumber = phoneUtil.parse(phoneNumber, regionCode)
        phoneUtil.isValidNumber(parsedNumber)
    } catch (e: Exception) {
        false
    }
}
