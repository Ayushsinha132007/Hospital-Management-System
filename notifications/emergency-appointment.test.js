"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { EmergencyAppointmentNotifier } = require("./emergency-appointment");

function createStore() {
  const sent = new Set();
  return {
    sent,
    async hasSent(key) { return sent.has(key); },
    async markSent(key) { sent.add(key); }
  };
}

function appointment(overrides = {}) {
  return {
    id: "APT-9001",
    reference: "EMG-9001",
    urgency: "EMERGENCY",
    patientContact: "patient@example.test",
    doctorContact: "doctor@example.test",
    scheduledAt: "2026-12-04T15:00:00.000Z",
    ...overrides
  };
}

test("sends acknowledgement to patient and alert to doctor", async () => {
  const calls = [];
  const notifier = new EmergencyAppointmentNotifier({
    patientChannel: { async send(message) { calls.push(["patient", message]); } },
    doctorChannel: { async send(message) { calls.push(["doctor", message]); } },
    deliveryStore: createStore()
  });

  const result = await notifier.notify(appointment());
  assert.equal(result.status, "sent");
  assert.equal(result.patient.status, "sent");
  assert.equal(result.doctor.status, "sent");
  assert.equal(calls.length, 2);
  assert.equal(calls[1][1].data.urgency, "EMERGENCY");
});

test("provider failure is returned and a later retry can succeed", async () => {
  const store = createStore();
  let patientAttempts = 0;
  const notifier = new EmergencyAppointmentNotifier({
    patientChannel: { async send() {
      patientAttempts += 1;
      if (patientAttempts === 1) throw new Error("provider unavailable");
    } },
    doctorChannel: { async send() {} },
    deliveryStore: store
  });

  const first = await notifier.notify(appointment());
  assert.equal(first.patient.status, "failed");
  assert.equal(first.doctor.status, "sent");

  const second = await notifier.notify(appointment());
  assert.equal(second.patient.status, "sent");
  assert.equal(second.doctor.duplicate, true);
  assert.equal(patientAttempts, 2);
});

test("missing patient contact is reported without blocking doctor alert", async () => {
  const notifier = new EmergencyAppointmentNotifier({
    patientChannel: { async send() {} },
    doctorChannel: { async send() {} },
    deliveryStore: createStore()
  });
  const result = await notifier.notify(appointment({ patientContact: null }));
  assert.equal(result.patient.reason, "missing_recipient");
  assert.equal(result.doctor.status, "sent");
  assert.equal(result.status, "partial_or_failed");
});

test("rejects non-emergency appointments", async () => {
  const notifier = new EmergencyAppointmentNotifier({
    patientChannel: { async send() {} },
    doctorChannel: { async send() {} },
    deliveryStore: createStore()
  });
  await assert.rejects(
    notifier.notify(appointment({ urgency: "NORMAL" })),
    /emergency appointments only/
  );
});
