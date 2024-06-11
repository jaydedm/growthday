package com.growthday.growthday.test.utils

import org.junit.runners.BlockJUnit4ClassRunner
import org.junit.runners.model.FrameworkMethod
import org.junit.runners.model.InitializationError

class SkipTestRunner(testClass: Class<*>) : BlockJUnit4ClassRunner(testClass) {

    override fun runChild(method: FrameworkMethod, notifier: org.junit.runner.notification.RunNotifier) {
        val skip = method.getAnnotation(Skip::class.java)
        if (skip != null) {
            notifier.fireTestIgnored(describeChild(method))
        } else {
            super.runChild(method, notifier)
        }
    }
}
