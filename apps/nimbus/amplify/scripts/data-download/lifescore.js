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

// Function to flatten assessment percentages
const flattenAssessments = (assessments) => {
	if (!assessments) return {};
	const result = {};
	assessments.forEach(assessment => {
		result[`${assessment.name}_percentage`] = assessment.percentage || 0;
	});
	return result;
};

// Function to flatten scorecard
const flattenScorecard = (scorecard) => {
	if (!scorecard) return {};
	const result = {};
	Object.entries(scorecard).forEach(([key, value]) => {
		result[`${key}_score`] = value || 0;
	});
	return result;
};

// Main processing function
async function processLifeScore() {
	const client = new MongoClient(mongoUrl);

	try {
		await client.connect();
		console.log('Connected to MongoDB');

		const db = client.db('GrowthDay');

		// Verify connection and database
		const dbInfo = await db.command({ buildInfo: 1 });
		console.log('Connected to database:', db.databaseName);
		console.log('MongoDB version:', dbInfo.version);

		for (const email of emails) {
			console.log('Processing email:', email);

			// Find user
			const user = await db.collection('User').findOne({ email: email });
			if (!user) {
				console.log('No user found for email:', email);
				continue;
			}

			console.log('Found user:', user.uuid);

			// Process Daily Habits
			const dailyHabits = await db.collection('DailyHabits')
				.find({ uuid: user.uuid })
				.sort({ createTimestamp: -1 })
				.toArray();
			console.log(`Found ${dailyHabits.length} daily habits for user`);

			const dailyResults = dailyHabits.map(habit => ({
				CreatedOn: convertToUserTimezone(habit.createTimestamp, user.ianaTimezone || 'GMT'),
				UpdatedOn: convertToUserTimezone(habit.updateTimestamp, user.ianaTimezone || 'GMT'),
				Type: habit.type || '',
				...flattenAssessments(habit.assessmentPercentage),
				...flattenScorecard(habit.scoreCard)
			}));

			// Process Weekly Habits
			const weeklyHabits = await db.collection('WeeklyHabits')
				.find({ uuid: user.uuid })
				.sort({ createTimestamp: -1 })
				.toArray();
			console.log(`Found ${weeklyHabits.length} weekly habits for user`);

			const weeklyResults = weeklyHabits.map(habit => ({
				CreatedOn: convertToUserTimezone(habit.createTimestamp, user.ianaTimezone || 'GMT'),
				UpdatedOn: convertToUserTimezone(habit.updateTimestamp, user.ianaTimezone || 'GMT'),
				Type: habit.type || '',
				...flattenAssessments(habit.assessmentPercentage),
				...flattenScorecard(habit.scoreCard)
			}));

			// Process Monthly Habits
			const monthlyHabits = await db.collection('MonthlyHabits')
				.find({ uuid: user.uuid })
				.sort({ createTimestamp: -1 })
				.toArray();
			console.log(`Found ${monthlyHabits.length} monthly habits for user`);

			const monthlyResults = monthlyHabits.map(habit => ({
				CreatedOn: convertToUserTimezone(habit.createTimestamp, user.ianaTimezone || 'GMT'),
				UpdatedOn: convertToUserTimezone(habit.updateTimestamp, user.ianaTimezone || 'GMT'),
				Type: habit.type || '',
				...flattenAssessments(habit.assessmentPercentage),
				...flattenScorecard(habit.scoreCard)
			}));

			// Export to CSV files
			if (dailyResults.length > 0) {
				const parser = new Parser();
				const csv = parser.parse(dailyResults);
				const filename = `${email}_daily_habits.csv`;
				fs.writeFileSync("./output_lifescore/"+filename, csv);
				console.log(`Exported daily habits for ${email} to ${filename}`);
			}

			if (weeklyResults.length > 0) {
				const parser = new Parser();
				const csv = parser.parse(weeklyResults);
				const filename = `${email}_weekly_habits.csv`;
				fs.writeFileSync("./output_lifescore/"+filename, csv);
				console.log(`Exported weekly habits for ${email} to ${filename}`);
			}

			if (monthlyResults.length > 0) {
				const parser = new Parser();
				const csv = parser.parse(monthlyResults);
				const filename = `${email}_monthly_habits.csv`;
				fs.writeFileSync("./output_lifescore/"+filename, csv);
				console.log(`Exported monthly habits for ${email} to ${filename}`);
			}
		}

		console.log('Life Score export completed successfully');

	} catch (error) {
		console.error('Error:', error);
		throw error;
	} finally {
		await client.close();
		console.log('MongoDB connection closed');
	}
}

// Create output directory if it doesn't exist
if (!fs.existsSync('./output_lifescore')){
	fs.mkdirSync('./output_lifescore');
}

processLifeScore().catch(console.error);
