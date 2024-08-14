# GrowthDay 3.0 - Android 

## Prerequisites:
1. Install [Android studio](https://developer.android.com/studio?gad_source=1&gclid=Cj0KCQjwgJyyBhCGARIsAK8LVLNdArzJeRoyCzwA74eQkZdat4d1BiH-s753O7Q7tmkB6M6sPLN_6HoaAljmEALw_wcB&gclsrc=aw.ds) if you don't have it (latest version should be okay)
2. Install npm project dependencies for Amplify outputs generation
   - ``` cd apps/android && npm i```
   
3. Generate Amplify artifacts
4. Configure Analytics:
    - Create an analytics.properties file in the root android directory
    - Within it, add the following:
    ```
    WRITE_KEY=<WRITE_KEY>
    DATA_PLANE_URL=<DATA_PLANE_URL>
    ```

    - TODO: Store these values somewhere they can easily be retrieved by all teammembers

## Running your Amplify sandbox:
```
npm run sandbox
```
Note: This will automatically generate amplify_outputs.json, no need 
to run makeconfig after this. Each time a change is made to the backend definition 
in your sandbox, it will regenerate this file. 

## Generate Amplify artifacts:

amplify_outputs.json (From main):

```
npm run makeconfig
```

Appsync models:
```
From Main:
npm run modelgen

From your sandbox:
npm run modelgen --stack=<your-stack-name>
```
Note: If generating models from your sandbox, you'll need to run modelgen
each time you deploy changes to any schema to get your updated models.

#### Running the project
Open the project in android studio, wait for indexing to finish and click play.