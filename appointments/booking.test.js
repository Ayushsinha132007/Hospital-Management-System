"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { AppointmentService } = require("./booking");

const future = "2099-01-01T10:00:00.000Z";

test("patient can book an available doctor slot", () => {
  const service = new AppointmentService();
  const appointment = service.book({ patientId: "P-1", doctorId: "D-1", startsAt: future });
  assert.equal(appointment.status, "BOOKED");
});

test("doctor slot cannot be double-booked", () => {
  const service = new AppointmentService();
  service.book({ patientId: "P-1", doctorId: "D-1", startsAt: future });
  assert.throws(
    () => service.book({ patientId: "P-2", doctorId: "D-1", startsAt: future }),
    /already booked/
  );
});

test("only the owning patient can cancel an appointment", () => {
  const service = new AppointmentService();
  const appointment = service.book({ patientId: "P-1", doctorId: "D-1", startsAt: future });
  assert.throws(() => service.cancel(appointment.id, "P-2"), /Not authorized/);
  assert.equal(service.cancel(appointment.id, "P-1").status, "CANCELLED");
});
