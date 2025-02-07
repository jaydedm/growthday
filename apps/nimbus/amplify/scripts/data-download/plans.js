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

// Function to flatten tasks and subtasks
const flattenTasks = (tasks, user) => {
	if (!tasks) return {};

	const result = {};
	tasks.forEach((task, index) => {
		const taskNum = index + 1;
		result[`Task_${taskNum}_Title`] = removeLineBreaks(task.title) || '';
        result[`Task_${taskNum}_Notes`] = removeLineBreaks(task.notes) || '';
		result[`Task_${taskNum}_Completed`] = task.complete ? 'Yes' : 'No';
        result[`Task_${taskNum}_CompletedDate`] = task.completedDate || '';
		result[`Task_${taskNum}_DueDate`] = task.dueDateTimestamp || '';
        result[`Task_${taskNum}_CreatedOn`] = convertToUserTimezone(task.createTimestamp, user.ianaTimezone || 'GMT'),

		// Format subtasks as key-value pairs separated by ||
		result[`Task_${taskNum}_Subtasks`] = task.tasks ?
			task.tasks.map(st =>
				`(Title:"${removeLineBreaks(st.title)}" , Completed:"${st.complete ? 'Yes' : 'No'}" , Notes:"${removeLineBreaks(st.notes)}" , CompletedDate:"${st.completedDate || ''}" , DueDate:"${st.dueDateTimestamp || ""}")`
			).join(' , ') : '';
	});

	return result;
};

// Main processing function
async function processPlans() {
    const client = new MongoClient(mongoUrl);

    try {
        await client.connect();
        console.log('Connected to MongoDB');

        // Explicitly specify the database name
        const db = client.db('GrowthDay');

        // Verify connection and database
        const dbInfo = await db.command({ buildInfo: 1 });
        console.log('Connected to database:', db.databaseName);
        console.log('MongoDB version:', dbInfo.version);

        const results = [];

        for (const email of emails) {
            console.log('Processing email:', email);

            // Find user with explicit email query
            const user = await db.collection('User').findOne({ email: email });
            if (!user) {
                console.log('No user found for email:', email);
                continue;
            }

            console.log('Found user:', user.uuid);

            // Find plans
            const plans = await db.collection('Plans').find({ uuid: user.uuid }).toArray();
            console.log(`Found ${plans.length} plans for user`);

            for (const plan of plans) {
                results.push({
                    Title: removeLineBreaks(plan.title || ''),
                    Notes: removeLineBreaks(plan.notes) || '',
                    DueDate: plan.dueDateTimestamp || '',
                    Completed: plan.complete ? 'Yes' : 'No',
                    CompletedDate: plan.completedDate || '',
                    CreatedOn: convertToUserTimezone(plan.createTimestamp, user.ianaTimezone || 'GMT'),
                    ...flattenTasks(plan.tasks, user),
                });
            }

            // Export to CSV for each user
            if (results.length > 0) {
                const parser = new Parser();
                const csv = parser.parse(results);
                const filename = `${email}.csv`;
                fs.writeFileSync("./output_plans/"+filename, csv);
                console.log(`Exported data for ${email} to ${filename}`);
            }

            // Clear results for next user
            results.length = 0;
        }

        console.log('Export completed successfully');

    } catch (error) {
        console.error('Error:', error);
        throw error;  // Re-throw to handle it in the calling code
    } finally {
        await client.close();
        console.log('MongoDB connection closed');
    }
}

function removeLineBreaks(str) {

    if (!str) {
        return ''
    }

    // Handles all types of line breaks: \n, \r, \r\n
    return str.replace(/[\r\n\x0B\x0C\u0085\u2028\u2029]+/g, ' ').trim();
}

processPlans().catch(console.error);
