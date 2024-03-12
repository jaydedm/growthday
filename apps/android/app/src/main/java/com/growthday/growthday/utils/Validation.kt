package com.growthday.growthday.utils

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
