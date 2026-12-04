"use strict";

/**
 * In-memory appointment booking example.
 * Production booking must enforce slot uniqueness transactionally in the database.
 */
class AppointmentService {
  constructor() {
    this.appointments = [];
    this.nextId = 1;
  }

  book({ patientId, doctorId, startsAt }) {
    if (!patientId || !doctorId || !startsAt) {
      throw new Error("Patient, doctor, and appointment time are required");
    }
    const start = new Date(startsAt);
    if (Number.isNaN(start.getTime())) throw new Error("Invalid appointment time");
    if (start <= new Date()) throw new Error("Appointment must be in the future");

    const occupied = this.appointments.some((appointment) =>
      appointment.doctorId === doctorId &&
      appointment.startsAt.getTime() === start.getTime() &&
      appointment.status === "BOOKED"
    );
    if (occupied) throw new Error("Doctor slot is already booked");

    const appointment = {
      id: this.nextId++,
      patientId,
      doctorId,
      startsAt: start,
      status: "BOOKED"
    };
    this.appointments.push(appointment);
    return { ...appointment };
  }

  cancel(appointmentId, requestingPatientId) {
    const appointment = this.appointments.find((item) => item.id === appointmentId);
    if (!appointment) throw new Error("Appointment not found");
    if (appointment.patientId !== requestingPatientId) {
      throw new Error("Not authorized to cancel this appointment");
    }
    if (appointment.status !== "BOOKED") throw new Error("Appointment is not active");
    appointment.status = "CANCELLED";
    return { ...appointment };
  }
}

module.exports = { AppointmentService };
