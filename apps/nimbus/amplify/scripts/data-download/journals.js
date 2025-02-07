const { MongoClient } = require('mongodb');
const { parse, format } = require('date-fns');
const { zonedTimeToUtc, utcToZonedTime } = require('date-fns-tz');
const fs = require('fs');
const { Parser } = require('json2csv');
const crypto = require('crypto');

// List of emails to process
const emails = [
];

// MongoDB connection string
const mongoUrl = '';

// Encryption constants
const TRANSFORMATION = 'aes-128-ecb';
const KEY_SIZE = 16;
const ENCRYPTION_KEY = ''; // Add your encryption key here

// Create secret key from encryption key
const createSecretKey = (encryptionKey) => {
	try {
		const key = Buffer.from(encryptionKey, 'utf8');
		const sha = crypto.createHash('sha1');
		const hashedKey = sha.update(key).digest();
		return Buffer.from(hashedKey.slice(0, KEY_SIZE)); // Take first 16 bytes
	} catch (error) {
		console.error('Error creating secret key:', error);
		return null;
	}
};

const SECRET_KEY = createSecretKey(ENCRYPTION_KEY);

// Helper function to convert UTC timestamp to user timezone
const convertToUserTimezone = (timestamp, timezone) => {
	if (!timestamp) return '';
	const date = new Date(parseInt(timestamp));
	const zonedDate = utcToZonedTime(date, timezone);
	return format(zonedDate, "yyyy-MM-dd'T'HH:mm:ss");
};

// Decryption function
const decryptData = (encryptedData) => {
	if (!encryptedData || !SECRET_KEY) return '';
	try {
		const decodedData = Buffer.from(encryptedData, 'base64');
		const decipher = crypto.createDecipheriv(TRANSFORMATION, SECRET_KEY, null);
		const decrypted = Buffer.concat([decipher.update(decodedData), decipher.final()]);
		return decrypted.toString('utf8');
	} catch (error) {
		console.error('Decryption error:', error);
		return '';
	}
};

// Main processing function
async function processJournals() {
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

			// Find journals
			const journals = await db.collection('DailyJournal')
				.find({ uuid: user.uuid })
				.sort({ createTimestamp: -1 })
				.toArray();

			console.log(`Found ${journals.length} journals for user`);

			for (const journal of journals) {
				const decryptedData = decryptData(journal.data);

				results.push({
					Category: removeLineBreaks(journal.category || ''),
					PromptCategory: removeLineBreaks(journal.prompt?.prompt_category || ''),
					PromptText: removeLineBreaks(journal.prompt?.prompt_text || ''),
					Content: removeLineBreaks(decryptedData),
					CreatedOn: convertToUserTimezone(journal.createTimestamp, user.ianaTimezone || 'GMT'),
				});
			}

			// Export to CSV for each user
			if (results.length > 0) {
				const parser = new Parser();
				const csv = parser.parse(results);
				const filename = `${email}_journals.csv`;
				fs.writeFileSync("./output_journals/"+filename, csv);
				console.log(`Exported journal data for ${email} to ${filename}`);
			}

			// Clear results for next user
			results.length = 0;
		}

		console.log('Journal export completed successfully');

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

    // Handles all types of line breaks: \n, \r, \r\n
    return str.replace(/[\r\n\x0B\x0C\u0085\u2028\u2029]+/g, ' ').trim();
}

processJournals().catch(console.error);
