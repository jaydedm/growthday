# GrowthDay 3.0 - Android 


## Prerequisites:

1. Install [Android studio](https://developer.android.com/studio?gad_source=1&gclid=Cj0KCQjwgJyyBhCGARIsAK8LVLNdArzJeRoyCzwA74eQkZdat4d1BiH-s753O7Q7tmkB6M6sPLN_6HoaAljmEALw_wcB&gclsrc=aw.ds) if you don't have it (latest version should be okay)
2. Install npm project dependencies for Amplify outputs generation
   - ``` cd apps/android && npm i```
   
3. Generate Amplify artifacts

## Generating Amplify Artifacts

### Generate amplify_outputs.json (From dev backend):
```
npm run makeconfig
```

Note: No need to run this if you're running your sandbox - running your sandbox will automatically generate this artifact.

### Generate Appsync models:
```
From dev backend:
npm run modelgen

From your sandbox:
npm run modelgen --stack=<your-stack-name>
```

### Running your amplify sandbox:

In scenarios where you need to make backend changes, you'll need to do so in your dev sandbox. 
If you're only making client changes, no need for the sandbox.

To start your sandbox, run:
```
npm run sandbox
```

Note: Each time a change is made to the backend definition in your sandbox, amplify_outputs.json will be regenerated.

For generating appsync models from changes in your sandbox, you'll need to run modelgen
each time you deploy changes to any schema to get your updated models.

When you're finished with your sandbox, be sure to delete it - leaving it up will result in additional AWS expenses

#### Running the project
Open the project in android studio, wait for indexing to finish and click play.