import { appPool } from "../conn";

export const dropTables = async function () {
	try {
		console.log("Attempting to drop and recreate schema...");
		await appPool.query(`
            DROP SCHEMA public CASCADE;
            CREATE SCHEMA public;
        `);
		console.log("Schema dropped and recreated successfully.");
	} catch (error) {
		console.error("Error while dropping and recreating schema:", error);
		throw error;
	}
};
