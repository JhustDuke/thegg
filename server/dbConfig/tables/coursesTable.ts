import { appPool } from "../";

interface course {
	course: {
		id: number;
		name: string; //unique
		isReviewedByExpert: boolean;
		topics: {
			id: number;
			title: string; //unique
			lesson: null | string;
			course_ref_id: string;
			isReviewedByExpert: boolean;
			foundational_topics: [];
			foundational_topic_ref: {
				topic_ref_id: number;
				topic_to_course_ref_id: number;
			};
		};
	};
}

export const createCoursesTable = async function () {
	try {
		await appPool.query(`
	CREATE TABLE IF NOT EXISTS 
		courses (
		id
				SERIAL PRIMARY KEY,
		name
				TEXT NOT NULL UNIQUE,
		course_is_reviewed_by_expert
				BOOLEAN NOT NULL DEFAULT false
		)
	`);
	} catch (error: any) {
		console.error("❌ Failed to create courses table:", error.message);
		throw error;
	}
};

export const createTopicsTable = async function () {
	try {
		await appPool.query(`
			CREATE TABLE IF NOT EXISTS 
				topics(
						id
								SERIAL PRIMARY KEY,
						course_ref_id
							INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
						title
							TEXT NOT NULL,
						lesson
							TEXT DEFAULT NULL,
						topic_is_reviewed_by_expert
							BOOLEAN  NOT NULL DEFAULT false,

						foundational_topics_ids
							INTEGER[] NOT NULL DEFAULT '{}'


						
				)
			`);
	} catch (error: any) {
		console.error("❌ Failed to create topics table:", error.message);
		throw error;
	}
};

const CreateFoundationTopicReferenceTable = async function () {
	try {
		await appPool.query(`

	CREATE TABLE IF NOT EXISTS foundation_topic_reference(
		topic_ref_id
			SERIAL PRIMARY KEY
					REFERENCES topics(id) ON DELETE CASCADE
		course_ref_id
			INTEGER 
					REFERENCES courses(id) ON DELETE CASCADE
			
	)
	
	`);
	} catch (error: any) {
		console.error("couldn't create foundations topic table", error.message);
	}
};

// export const createFoundationsTopicTable = async function () {
// 	try {
// 		await appPool.query(`
// 			CREATE TABLE IF NOT EXISTS foundational_topics (
// 				topic_id
// 						INTEGER NOT NULL
// 									REFERENCES topics(id) ON DELETE CASCADE,
// 				required_topic_id
// 						INTEGER NOT NULL
// 									REFERENCES topics(id) ON DELETE CASCADE,
// 				PRIMARY KEY (topic_id, required_topic_id)
// 			)
// 		`);
// 	} catch (error: any) {
// 		console.error("❌ Failed to create prerequisites table:", error.message);
// 		throw error;
// 	}
// };

// export const createFoundationsTopicReference = async function () {
// 	try {
// 		await appPool.query(`
// 				CREATE TABLE IF NOT EXIST foundational_topics_reference (
// 				reference_id
// 						INTEGER NOT NULL
// 									REFERENCES foundational_topics(id) ON DELETE CASCADE
// 				)`);
// 	} catch (err: any) {}
// };

// export const createQuestionsTable = async function () {
// 	try {
// 		await appPool.query(`
// 			CREATE TABLE IF NOT EXISTS questions (
// 				id
// 						SERIAL PRIMARY KEY,
// 				topic_id
// 						INTEGER NOT NULL
// 								REFERENCES topics(id) ON DELETE CASCADE,
// 				question
// 						TEXT NOT NULL,
// 				answer
// 						TEXT NOT NULL
// 			)
// 		`);
// 	} catch (error: any) {
// 		console.error("❌ Failed to create questions table:", error.message);
// 		throw error;
// 	}
// };
