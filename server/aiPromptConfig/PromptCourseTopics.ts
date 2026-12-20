import { GoogleGenAI } from "@google/genai";
import { useRuntimeConfig } from "#imports";
import { TopicToCreate as GeneratedTopic } from "~~/shared";

export const promptAiForCourseTopics = async function (
	courseName: string,
	aiModel: string = "gemini-3.5-flash-lite"
) {
	const geminiClient = new GoogleGenAI({
		apiKey: useRuntimeConfig().geminiKey,
	});

	const geminiResponse = await geminiClient.models.generateContent({
		model: aiModel,

		contents: `
  Create a beginner undergraduate course called "${courseName}".
   Return JSON only, in exactly this shape: {"topics":[{"title":"...","foundationTitles":["..."]}]}.
   Return exactly 6 topics, ordered from easiest to hardest.
   foundationTitles lists up to 3 simpler topics a student must know first.
   Each one must be the exact title of a topic that appears earlier in the list.
   The first topics have an empty foundationTitles list.
   Use short, common titles, and spell a topic the same way every time it appears.
   Do not write lessons.`,
		config: { responseMimeType: "application/json" },
	});

	let parsedCourse: any;
	try {
		parsedCourse = JSON.parse(geminiResponse.text ?? "");
	} catch (error: any) {
		throw new Error("Gemini did not return valid JSON");
	}

	// shape check, so a bad answer never reaches the DB
	if (
		!parsedCourse ||
		!Array.isArray(parsedCourse.topics) ||
		parsedCourse.topics.length === 0
	) {
		throw new Error("Gemini answer has no topics list");
	}

	const generatedTopics: GeneratedTopic[] = [];
	for (
		let topicIndex = 0;
		topicIndex < parsedCourse.topics.length;
		topicIndex++
	) {
		const rawTopic = parsedCourse.topics[topicIndex];

		if (
			typeof rawTopic?.title !== "string" ||
			!Array.isArray(rawTopic.foundationTitles)
		) {
			throw new Error(
				`Gemini topic ${topicIndex} is missing a title or foundationTitles`
			);
		}

		const foundationTitles: string[] = [];
		for (
			let foundationIndex = 0;
			foundationIndex < rawTopic.foundationTitles.length;
			foundationIndex++
		) {
			const foundationTitle = rawTopic.foundationTitles[foundationIndex];

			if (typeof foundationTitle !== "string") {
				throw new Error(
					`Gemini topic ${topicIndex} has a foundation that is not text`
				);
			}

			foundationTitles.push(foundationTitle);
		}

		generatedTopics.push({ title: rawTopic.title, foundationTitles });
	}

	return generatedTopics;
};
