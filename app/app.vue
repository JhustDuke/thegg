<template>
	<div class="container py-4">
		<h1 class="h3 blue-text text-darken-3">The Good Grade</h1>

		<form
			class="input-group my-3"
			@submit.prevent="loadCourseLessons">
			<input
				v-model="typedCourseName"
				class="form-control"
				placeholder="Course name e.g. Sociology" />
			<button
				class="btn blue darken-2 white-text"
				:disabled="isLoadingCourse">
				Get lessons
			</button>
		</form>

		<div
			v-if="isLoadingCourse"
			class="d-flex align-items-center gap-2 grey-text text-darken-2">
			<span class="spinner-border spinner-border-sm"></span>
			<span>{{ loadingMessage }}</span>
		</div>

		<div
			v-if="errorMessage"
			class="alert red lighten-4 red-text text-darken-4">
			{{ errorMessage }}
		</div>

		<div v-if="shownCourse">
			<h2 class="h4 text-capitalize my-3">{{ shownCourse.name }}</h2>

			<div
				v-for="(topic, topicIndex) in shownCourse.topics"
				:key="topicIndex"
				class="card mb-3">
				<div class="card-header grey lighten-4 fw-bold text-capitalize">
					{{ topic.title }}
				</div>
				<div class="card-body">{{ topic.lesson }}</div>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
	import { ref } from "vue";

	interface ShownCourse {
		name: string;
		topics: { title: string; lesson: string }[];
	}

	const typedCourseName = ref("");
	const isLoadingCourse = ref(false);
	const loadingMessage = ref("");
	const errorMessage = ref("");
	const shownCourse = ref<ShownCourse | null>(null);

	const loadCourseLessons = async function () {
		const courseName = typedCourseName.value.trim();

		if (!courseName || isLoadingCourse.value) {
			return;
		}

		isLoadingCourse.value = true;
		loadingMessage.value = "Looking for the course...";
		errorMessage.value = "";
		shownCourse.value = null;

		try {
			shownCourse.value = await $fetch<ShownCourse>("/api/courses", {
				query: { name: courseName },
			}).catch(function (error) {
				// only a missing course gets generated e.g. 404
				if (error.statusCode !== 404) {
					throw error;
				}

				loadingMessage.value = "Writing your lessons...";

				return $fetch<ShownCourse>("/api/courses", {
					method: "POST",
					body: { name: courseName },
				});
			});
		} catch (error: any) {
			errorMessage.value =
				error.data?.statusMessage || "Something went wrong, try again";
		} finally {
			isLoadingCourse.value = false;
		}
	};
</script>
