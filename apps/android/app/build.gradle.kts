import com.datadog.gradle.plugin.SdkCheckLevel
import java.util.Properties

plugins {
  id("androidx.room")
  id("com.android.application")
  id("org.jetbrains.kotlin.android")
  id("com.google.gms.google-services")
  id("org.jetbrains.kotlin.plugin.compose")
  id("org.jetbrains.kotlin.plugin.serialization")
  id("com.datadoghq.dd-sdk-android-gradle-plugin") version "1.21.0"
  id("com.google.dagger.hilt.android") version "2.57.2"
  id("com.google.devtools.ksp") version "2.3.3"
  id("com.google.firebase.crashlytics")
  id("com.google.firebase.firebase-perf")
}

val statsigPropertiesFile = rootProject.file("statsig.properties")
val statsigProperties = Properties().apply {
  load(statsigPropertiesFile.inputStream())
}

android {

  room {
    schemaDirectory("$projectDir/schemas")
  }

  namespace = "com.growthday"
  compileSdk = 35

  defaultConfig {
    applicationId = "com.growthday"
    minSdk = 29
    targetSdk = 35
    versionCode = 5
    versionName = "3.4"
    multiDexEnabled = true
    ndk {
      debugSymbolLevel = "FULL"
    }
    vectorDrawables.useSupportLibrary = true
    buildConfigField(
      "String",
      "STATSIG_CLIENT_KEY",
      "\"${statsigProperties["STATSIG_CLIENT_KEY"]}\""
    )
    testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
  }

  buildTypes {
    release {
      isMinifyEnabled = false
      proguardFiles(
        getDefaultProguardFile("proguard-android-optimize.txt"),
        "proguard-rules.pro"
      )
    }
    debug {
      isDebuggable = true
      kotlinOptions {
        freeCompilerArgs = listOf("-Xdebug")
      }
    }
  }
  compileOptions {
    isCoreLibraryDesugaringEnabled = true
    sourceCompatibility = JavaVersion.VERSION_17
    targetCompatibility = JavaVersion.VERSION_17
  }
  kotlinOptions {
    jvmTarget = "17"
  }
  buildFeatures {
    viewBinding = true
    compose = true
    buildConfig = true
  }

  packaging {
    resources.excludes.addAll(
      listOf(
        "META-INF/LICENSE.md",
        "META-INF/LICENSE-notice.md",
      )
    )
    jniLibs {
      useLegacyPackaging = true
    }
  }
}

datadog {
  checkProjectDependencies = SdkCheckLevel.WARN
}

dependencies {
  implementation("com.patrykandpatrick.vico:compose-m3:2.4.0-alpha.4")
  implementation("androidx.recyclerview:recyclerview:1.4.0")
  val composeBom = platform("androidx.compose:compose-bom:2025.12.00")
  val rcVersion = "9.16.0-alphaaidl01"
  val brazeVersion = "40.1.0"
  val amplifyVersion = "2.30.4"
  val navVersion = "2.9.6"
  val hiltVersion = "2.57.2"
  val androidxHiltVersion = "1.3.0"
  val roomVersion = "2.8.4"
  val lottieVersion = "6.7.1"
  val dataDogVersion = "3.4.0"

  implementation("com.airbnb.android:lottie-compose:$lottieVersion")
  implementation(platform("com.google.firebase:firebase-bom:34.7.0"))
  implementation("com.google.firebase:firebase-analytics")
  implementation("com.google.firebase:firebase-messaging")
  implementation("com.google.firebase:firebase-crashlytics")
  implementation("com.google.firebase:firebase-perf-ktx")

  // Room
  implementation("androidx.room:room-runtime:$roomVersion")
  implementation("androidx.room:room-paging:$roomVersion")
  implementation("androidx.room:room-ktx:$roomVersion")
  annotationProcessor("androidx.room:room-compiler:$roomVersion")
  ksp("androidx.room:room-compiler:$roomVersion")

  // Branch IO
  implementation("io.branch.sdk.android:library:5.20.3")
  implementation("com.google.android.gms:play-services-ads-identifier:18.2.0")

  // Hilt deps
  implementation("com.google.dagger:hilt-android:$hiltVersion")
  ksp("com.google.dagger:hilt-android-compiler:$hiltVersion")
  ksp("com.google.dagger:dagger-compiler:$hiltVersion")
  implementation("androidx.hilt:hilt-navigation-compose:$androidxHiltVersion")
  ksp("androidx.hilt:hilt-compiler:$androidxHiltVersion")

  // Compose deps
  implementation(composeBom)
  implementation("androidx.compose.material3:material3")
  implementation("androidx.compose.ui:ui-tooling-preview")
  implementation("androidx.compose.ui:ui-text-google-fonts")
  implementation("androidx.compose.runtime:runtime-livedata")
  implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.10.0")
  implementation("androidx.constraintlayout:constraintlayout-compose:1.1.1")
  implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:1.10.2")
  implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.10.2")
  implementation("io.coil-kt:coil-compose:2.7.0")
  implementation("com.github.jeziellago:compose-markdown:0.5.6")
  implementation("com.google.accompanist:accompanist-swiperefresh:0.36.0")
  implementation("androidx.datastore:datastore-preferences:1.2.0")
  coreLibraryDesugaring("com.android.tools:desugar_jdk_libs:2.1.5")

  // Amplify deps
  implementation("com.amplifyframework:aws-api:$amplifyVersion")
  implementation("com.amplifyframework:aws-auth-cognito:$amplifyVersion")
  implementation("com.amplifyframework:aws-datastore:$amplifyVersion")
  implementation("com.amplifyframework:aws-storage-s3:$amplifyVersion")
  implementation("com.amplifyframework:core-kotlin:$amplifyVersion")

  // Core deps
  implementation("org.jetbrains.kotlinx:kotlinx-datetime:0.7.1-0.6.x-compat")
  implementation("org.jetbrains.kotlin:kotlin-reflect:2.2.21")
  implementation("com.google.code.gson:gson:2.13.2")
  implementation("androidx.core:core-ktx:1.17.0")
  implementation("androidx.appcompat:appcompat:1.7.1")
  implementation("androidx.navigation:navigation-compose:$navVersion")
  implementation("androidx.media3:media3-exoplayer:1.8.0")
  implementation("androidx.media3:media3-exoplayer-hls:1.8.0")
  implementation("androidx.media3:media3-session:1.8.0")
  implementation("androidx.media3:media3-ui:1.8.0")
  implementation("androidx.media3:media3-cast:1.8.0")
  implementation("com.google.android.gms:play-services-cast-framework:22.2.0")
  implementation("androidx.activity:activity-compose:1.12.1")
  implementation("androidx.constraintlayout:constraintlayout:2.2.1")
  implementation("androidx.lifecycle:lifecycle-livedata-ktx:2.10.0")
  implementation("androidx.navigation:navigation-ui-ktx:2.9.6")
  implementation("com.rudderstack.android.sdk:core:1.27.2")
  implementation("com.revenuecat.purchases:purchases:$rcVersion")
  implementation("com.revenuecat.purchases:purchases-ui:$rcVersion")
  implementation("androidx.compose.material3:material3-window-size-class:1.4.0")
  implementation("com.github.statsig-io:android-sdk:4.45.1")
  implementation("com.datadoghq:dd-sdk-android-rum:$dataDogVersion")
  implementation("com.datadoghq:dd-sdk-android-ndk:$dataDogVersion")
  implementation("com.datadoghq:dd-sdk-android-logs:$dataDogVersion")
  implementation("com.datadoghq:dd-sdk-android-compose:$dataDogVersion")
  implementation("com.datadoghq:dd-sdk-android-session-replay:$dataDogVersion")
  implementation("com.datadoghq:dd-sdk-android-session-replay-material:$dataDogVersion")
  implementation("com.datadoghq:dd-sdk-android-session-replay-compose:$dataDogVersion")
  implementation("androidx.compose.material:material-icons-extended:1.7.8")
  implementation("androidx.compose.material:material:1.7.8")
  implementation("androidx.work:work-runtime-ktx:2.11.0")
  implementation("org.wordpress:aztec:1098-884864d6d4264f109ff0e287f0c6924440fc30be")
  implementation("com.hbb20:ccp:2.7.3")
  implementation("com.googlecode.libphonenumber:libphonenumber:9.0.20")
  implementation("co.daily:client:0.36.0")
  implementation("com.google.accompanist:accompanist-permissions:0.37.3")
  implementation("com.google.accompanist:accompanist-pager:0.36.0")

  // Braze deps
  implementation("com.braze:android-sdk-ui:$brazeVersion")
  implementation("com.braze:android-sdk-jetpack-compose:$brazeVersion")
  implementation("com.braze:android-sdk-location:$brazeVersion")

  // Unit test deps
  testImplementation("androidx.room:room-testing:$roomVersion")
  testImplementation("junit:junit:4.13.2")
  testImplementation("org.robolectric:robolectric:4.16")
  testImplementation("org.jetbrains.kotlinx:kotlinx-coroutines-test:1.10.2")
  testImplementation("io.mockk:mockk:1.14.7")
  testImplementation("androidx.arch.core:core-testing:2.2.0")

  // Integration test deps
  androidTestImplementation(composeBom)
  androidTestImplementation("androidx.compose.ui:ui-test-junit4")
  androidTestImplementation("androidx.test.espresso:espresso-core:3.7.0")
  androidTestImplementation("androidx.test:runner:1.7.0")
  androidTestImplementation("androidx.test.ext:junit-ktx:1.3.0")
  androidTestImplementation("io.mockk:mockk-android:1.14.7")
  androidTestImplementation("androidx.test:core-ktx:1.7.0")
  debugImplementation("androidx.compose.ui:ui-test-manifest")
  debugImplementation("androidx.compose.ui:ui-tooling")

  // Camera preview deps
  implementation("androidx.camera:camera-camera2:1.5.2")
  implementation("androidx.camera:camera-lifecycle:1.5.2")
  implementation("androidx.camera:camera-view:1.5.2")
  implementation("androidx.camera:camera-core:1.5.2")

  modules {
    module("org.commonmark:commonmark") {
      replacedBy("com.atlassian.commonmark:commonmark", "i said so")
    }

    module("org.commonmark:commonmark-ext-gfm-strikethrough") {
      replacedBy("com.atlassian.commonmark:commonmark-ext-gfm-strikethrough", "i said so")
    }
  }
}
