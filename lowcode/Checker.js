export default {
	// Fictional bookings for room R5 "Design Studio" (same as the code-based app)
	bookings: [
		{ id: "B7", title: "UX Critique Session", start: "11:00", end: "12:00" },
		{ id: "B8", title: "Portfolio Review", start: "17:00", end: "18:00" }
	],
	MAX_MINUTES: 120,

	toMinutes (hhmm) {
		const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(hhmm || "").trim());
		return m ? Number(m[1]) * 60 + Number(m[2]) : NaN;
	},

	fmt (minutes) {
		const h = Math.floor(minutes / 60), m = minutes % 60;
		return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
	},

	nowMinutes () {
		const d = new Date();
		return d.getHours() * 60 + d.getMinutes();
	},

	// Same check order as the code-based contract
	check (startTime, durationText, roomBlocked, now) {
		const current = (now === undefined) ? this.nowMinutes() : now;
		const dur = String(durationText ?? "").trim() === "" ? NaN : Number(durationText);
		if (!Number.isInteger(dur) || dur <= 0) {
			return { available: false, reasonCode: "INVALID_DURATION", message: "Duration must be a whole number of minutes greater than 0." };
		}
		const start = this.toMinutes(startTime);
		if (Number.isNaN(start)) {
			return { available: false, reasonCode: "INVALID_TIME", message: "Please enter a valid start time (HH:MM)." };
		}
		const end = start + dur;
		if (end > 1440) {
			return { available: false, reasonCode: "OUT_OF_RANGE", message: "End time cannot be after 24:00." };
		}
		if (start <= current) {
			return { available: false, reasonCode: "PAST_TIME", message: "Start time must be after the current time." };
		}
		if (dur > this.MAX_MINUTES) {
			return { available: false, reasonCode: "TOO_LONG", message: "Booking is " + dur + " minutes long. Maximum allowed is 120 minutes (2 hours)." };
		}
		if (roomBlocked === true) {
			return { available: false, reasonCode: "ROOM_BLOCKED", message: "\"Design Studio\" is currently blocked and cannot be booked." };
		}
		const c = this.bookings.find(b => start < this.toMinutes(b.end) && end > this.toMinutes(b.start));
		if (c) {
			return { available: false, reasonCode: "OVERLAP", message: "Overlaps with \"" + c.title + "\" (" + c.start + "-" + c.end + ")." };
		}
		return { available: true, reasonCode: "AVAILABLE", message: "\"Design Studio\" is available from " + this.fmt(start) + " to " + this.fmt(end) + " (" + dur + " min)." };
	},

	// The 8 shared tests, fixed now = 14:00 (840 min)
	runTests () {
		const before = JSON.stringify(this.bookings);
		const cases = [
			["T1", "15:00", "60", false, "AVAILABLE"],
			["T2", "17:30", "60", false, "OVERLAP"],
			["T3", "15:00", "60", true, "ROOM_BLOCKED"],
			["T4", "15:00", "0", false, "INVALID_DURATION"],
			["T5", "15:00", "121", false, "TOO_LONG"],
			["T6", "10:00", "60", false, "PAST_TIME"],
			["T7", "16:00", "60", false, "AVAILABLE"]
		];
		const rows = cases.map(c => {
			const r = this.check(c[1], c[2], c[3], 840);
			return { test: c[0], input: c[1] + " / " + c[2] + (c[3] ? " / blocked" : ""), expected: c[4], observed: r.reasonCode, pass: r.reasonCode === c[4] };
		});
		const same = JSON.stringify(this.bookings) === before;
		rows.push({ test: "T8", input: "bookings after T1-T7", expected: "unchanged", observed: same ? "unchanged" : "changed", pass: same });
		return rows;
	},

	// One line per test, easier to read in the Response panel
	summary () {
		const rows = this.runTests();
		const passed = rows.filter(r => r.pass).length;
		return rows.map(r => r.test + " | " + r.input + " | expected " + r.expected + " | observed " + r.observed + " | " + (r.pass ? "PASS" : "FAIL")).concat(["Passed: " + passed + " / " + rows.length]);
	}
}
