import { createCoursesTable, createTopicsTable } from "./coursesTable";

import { dropTables } from "./dropTable";

export const initTables = async function () {
	// order matters: later tables point at earlier ones

	//await dropTables();
	await createCoursesTable();
	await createTopicsTable();

	console.log("all Tables ready");
};
