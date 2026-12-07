// Pembantu HTTP biasa untuk semua endpoint API STMS.
const { NextResponse } = require("next/server");

// Kelewatan tiruan 300-600ms (mengikut PRD, simulasi rangkaian)
async function delay() {
  const ms = 300 + Math.floor(Math.random() * 300);
  await new Promise((r) => setTimeout(r, ms));
}

function ok(data, init) {
  return NextResponse.json({ ok: true, data }, init);
}

function fail(message, status = 400) {
  return NextResponse.json({ ok: false, ralat: message }, { status });
}

function getQuery(req) {
  const { searchParams } = new URL(req.url);
  const q = {};
  searchParams.forEach((v, k) => (q[k] = v));
  return q;
}

module.exports = { delay, ok, fail, getQuery };
