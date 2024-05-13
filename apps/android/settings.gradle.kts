pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
        maven {
          url =  uri("https://maven.pkg.jetbrains.space/kotlin/p/kotlin/dev/")
        }
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
        maven { url = uri("https://jitpack.io") }
        maven {
          url =  uri("https://androidx.dev/storage/compose-compiler/repository/")
        }
        maven {
          url = uri("https://maven.pkg.jetbrains.space/kotlin/p/kotlin/dev/")
        }
    }
}

rootProject.name = "GrowthDay"
include(":app") // NON-NLS
