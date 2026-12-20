import { defineEventHandler, getQuery, createError } from "h3";

import { getCourseModel } from "../dbConfig/models";

export default defineEventHandler(async function (event) {
	try {
		const queryParams = getQuery(event);

		if (!queryParams.name || typeof queryParams.name !== "string") {
			throw createError({
				statusCode: 400,
				statusMessage: "Course name is required",
			});
		}

		// match how POST saves it e.g. "SocioLogy" -> "sociology"
		const courseName = queryParams.name.trim().toLowerCase();

		const course = await getCourseModel(courseName);

		if (!course) {
			throw createError({
				statusCode: 404,
				statusMessage: "Course not found",
			});
		}

		return course;
	} catch (error: any) {
		console.error("❌ Failed to get course:", error.message);

		if (error.statusCode) {
			throw error;
		}

		throw createError({
			statusCode: 500,
			message: "Failed to get course",
		});
	}
});
