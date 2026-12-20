import { defineEventHandler, readBody, createError } from "h3";

import { createCourseModel, throwIfCourseExists } from "../dbConfig/models";
import { promptAiForCourseTopics } from "../aiPromptConfig";
import { TopicToCreate } from "~~/shared";

interface CourseRequest {
	name: string;
}

const aiModels = [
	"gemini-3.6-flash",
	"gemini-3.5-flash",
	"gemini-3.5-flash-lite",
	"gemini-3.1-flash-lite",
];

export default defineEventHandler(async function (event) {
	try {
		const requestBody = await readBody<CourseRequest>(event);

		if (!requestBody.name || typeof requestBody.name !== "string") {
			throw createError({
				statusCode: 400,
				statusMessage: "Course name is required",
			});
		}

		const courseName = requestBody.name.trim().toLowerCase();

		await throwIfCourseExists(courseName).catch(function (error) {
			// duplicate e.g. 'Course "Sociology" already exists'
			if (error.message.includes("already exists")) {
				throw createError({
					statusCode: 409,
					statusMessage: error.message,
				});
			}

			throw error;
		});

		const generatedTopics = await runOtherModelsIfOneFails({
			modelsArr: aiModels,
			promptAiModel: function (modelName) {
				return promptAiForCourseTopics(courseName, modelName);
			},
		});

		const courseId = await createCourseModel(courseName, generatedTopics);

		return {
			success: true,
			message: "Course created successfully",
			courseId,
			name: courseName,
			topics: generatedTopics,
		};
	} catch (error: any) {
		console.error("❌ Failed to create course:", error.message);

		if (error.statusCode) {
			throw error;
		}

		throw createError({
			statusCode: 500,
			message: error.message || "Failed to create course",
		});
	}
});

/**
 * what do  i want ?
 * i want to store all the available free models in an array
 * and then in each request i simply check is the code >= 500
 * if yes i move the index in the array +1
 * so it starts with index[0]
 */
const runOtherModelsIfOneFails = async function ({
	modelsArr,
	promptAiModel,
}: {
	modelsArr: string[];
	promptAiModel: (modelName: string) => Promise<TopicToCreate[]>;
}) {
	let index = 0;

	while (index < modelsArr.length) {
		try {
			console.log("running model", modelsArr[index]);
			return await promptAiModel(modelsArr[index]!);
		} catch (error: any) {
			if (error.code >= 500) {
				index++;
			} else {
				throw error;
			}
		}
	}

	// every model was overloaded
	throw new Error("All AI models are currently overloaded");
};
