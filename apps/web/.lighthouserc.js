module.exports = {
  ci: {
    collect: {
      startServerCommand: "npm start",
      startServerReadyPattern: "Ready in",
      url: ["http://localhost:3000"],  // Ensure this matches your app's URL
      numberOfRuns: 3,
      settings: { preset: "desktop" }
    },
    assert: {
      includePassedAssertions: true,
      assertions: {
        "categories:performance": ["error", { minScore: 0.95 }], //GOAL: 0.85+
        "categories:accessibility": ["error", { minScore: 0.72 }], //GOAL: 0.90+
        "categories:seo": ["error", { minScore: 1 }], //GOAL: 1
        "categories:best-practices": ["error", { minScore: 0.95 }], //GOAL: 0.95+
        "first-contentful-paint": ["error", { maxNumericValue: 1600 }], //GOAL: <1600
        "largest-contentful-paint": ["error", { maxNumericValue: 2000 }], //GOAL: <2000
        "cumulative-layout-shift": ["error", { maxNumericValue: 0.1 }], //GOAL: <0.1
        "interactive": ["error", { maxNumericValue: 3800 }], //GOAL: <3800
        "total-blocking-time": ["error", { maxNumericValue: 200 }], //GOAL: <200
        "unused-javascript": ["error", { maxNumericValue: 1024 }], //GOAL: <1024
        "unused-css-rules": ["error", { maxNumericValue: 1024 }], //GOAL: <1024
        "image-aspect-ratio": ["error", { minScore: 1 }], //GOAL: 1
        "color-contrast": ["error", { minScore: 0 }], //GOAL: 1
        "redirects": ["error", { maxNumericValue: 0 }] //GOAL: 0
      }
    },
    upload: {
      target: "temporary-public-storage"
    }
  }
};
