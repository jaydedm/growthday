const { MongoClient } = require('mongodb');
const { parse, format } = require('date-fns');
const { zonedTimeToUtc, utcToZonedTime } = require('date-fns-tz');
const fs = require('fs');
const { Parser } = require('json2csv');

// List of emails to process
const emails = [
];

// MongoDB connection string
const mongoUrl = '';

// Helper function to convert UTC timestamp to user timezone
const convertToUserTimezone = (timestamp, timezone) => {
    if (!timestamp) return '';
    const date = new Date(parseInt(timestamp));
    const zonedDate = utcToZonedTime(date, timezone);
    return format(zonedDate, "yyyy-MM-dd'T'HH:mm:ss");
};

// Function to flatten milestones
const flattenMilestones = (milestones, user) => {
    if (!milestones) return {};

    const result = {};
    milestones.forEach((milestone, index) => {
        const milestoneNum = index + 1;
        result[`Milestone_${milestoneNum}_Title`] = removeLineBreaks(milestone.title) || '';
        result[`Milestone_${milestoneNum}_DueDate`] = convertToUserTimezone(milestone.dueDate, user.ianaTimezone || 'GMT');
        result[`Milestone_${milestoneNum}_Completed`] = milestone.complete ? 'Yes' : 'No';
        result[`Milestone_${milestoneNum}_CompletedDate`] = milestone.completedTimestamp ?
            convertToUserTimezone(milestone.completedTimestamp, user.ianaTimezone || 'GMT') : '';
    });

    return result;
};

// Main processing function
async function processGoals() {
    const client = new MongoClient(mongoUrl);

    try {
        await client.connect();
        console.log('Connected to MongoDB');

        const db = client.db('GrowthDay');

        // Verify connection and database
        const dbInfo = await db.command({ buildInfo: 1 });
        console.log('Connected to database:', db.databaseName);
        console.log('MongoDB version:', dbInfo.version);

        const results = [];

        for (const email of emails) {
            console.log('Processing email:', email);

            // Find user
            const user = await db.collection('User').findOne({ email: email });
            if (!user) {
                console.log('No user found for email:', email);
                continue;
            }

            console.log('Found user:', user.uuid);

            // Find goals
            const goals = await db.collection('Goals').find({ uuid: user.uuid }).toArray();
            console.log(`Found ${goals.length} goals for user`);

            for (const goal of goals) {
                results.push({
                    Title: removeLineBreaks(goal.title || ''),
                    Description: removeLineBreaks(goal.description) || '',
                    DueDate: convertToUserTimezone(goal.dueDate, user.ianaTimezone || 'GMT'),
                    Completed: goal.complete ? 'Yes' : 'No',
                    CompletedDate: goal.completedTimestamp ?
                        convertToUserTimezone(goal.completedTimestamp, user.ianaTimezone || 'GMT') : '',
                    CreatedOn: convertToUserTimezone(goal.createTimestamp, user.ianaTimezone || 'GMT'),
                    FocusAreas: goal.focusAreas ? goal.focusAreas.join(', ') : '',
                    ...flattenMilestones(goal.milestones, user),
                });
            }

            // Export to CSV for each user
            if (results.length > 0) {
                const parser = new Parser();
                const csv = parser.parse(results);
                const filename = `${email}_goals.csv`;
                fs.writeFileSync("./output_goals/"+filename, csv);
                console.log(`Exported goals data for ${email} to ${filename}`);
            }

            // Clear results for next user
            results.length = 0;
        }

        console.log('Goals export completed successfully');

    } catch (error) {
        console.error('Error:', error);
        throw error;
    } finally {
        await client.close();
        console.log('MongoDB connection closed');
    }
}

function removeLineBreaks(str) {
    if (!str) {
        return ''
    }
    return str.replace(/[\r\n\x0B\x0C\u0085\u2028\u2029]+/g, ' ').trim();
}

processGoals().catch(console.error);
