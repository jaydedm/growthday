package com.growthday.growthday.test.utils

@Target(AnnotationTarget.FUNCTION)
@Retention(AnnotationRetention.RUNTIME)
annotation class Skip(val reason: String)
