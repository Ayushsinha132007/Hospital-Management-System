"use strict";

/**
 * Emergency appointment notification orchestrator.
 *
 * Call only after the appointment has been committed to persistent storage.
 * Inject provider adapters and a durable idempotency store in production.
 */
class EmergencyAppointmentNotifier {
  constructor({ patientChannel, doctorChannel, deliveryStore }) {
    if (!patientChannel || !doctorChannel || !deliveryStore) {
      throw new Error("Patient channel, doctor channel, and delivery store are required");
    }
    this.patientChannel = patientChannel;
    this.doctorChannel = doctorChannel;
    this.deliveryStore = deliveryStore;
  }

  async notify(appointment) {
    validateAppointment(appointment);
    const eventKey = `emergency-appointment:${appointment.id}:created`;

    const patientKey = `${eventKey}:patient`;
    const doctorKey = `${eventKey}:doctor`;

    const [patient, doctor] = await Promise.all([
      this.deliverOnce(patientKey, appointment.patientContact, () =>
        this.patientChannel.send({
          to: appointment.patientContact,
          template: "emergency-appointment-acknowledgement",
          data: {
            appointmentReference: appointment.reference,
            nextStep: "Please follow the hospital emergency-care instructions."
          }
        })
      ),
      this.deliverOnce(doctorKey, appointment.doctorContact, () =>
        this.doctorChannel.send({
          to: appointment.doctorContact,
          template: "emergency-appointment-alert",
          data: {
            appointmentReference: appointment.reference,
            urgency: "EMERGENCY",
            scheduledAt: appointment.scheduledAt
          }
        })
      )
    ]);

    return {
      appointmentId: appointment.id,
      status: patient.status === "sent" && doctor.status === "sent" ? "sent" : "partial_or_failed",
      patient,
      doctor
    };
  }

  async deliverOnce(key, recipient, send) {
    if (!recipient) return { status: "failed", reason: "missing_recipient" };
    if (await this.deliveryStore.hasSent(key)) return { status: "sent", duplicate: true };

    try {
      await send();
      // The store should enforce a unique key atomically in production.
      await this.deliveryStore.markSent(key);
      return { status: "sent", duplicate: false };
    } catch (_error) {
      // Do not log recipient details or provider payloads; caller can retry safely.
      return { status: "failed", reason: "provider_error" };
    }
  }
}

function validateAppointment(appointment) {
  if (!appointment || !appointment.id || !appointment.reference ||
      !appointment.patientContact || !appointment.doctorContact || !appointment.scheduledAt) {
    throw new Error("Appointment id, reference, contacts, and scheduled time are required");
  }
  if (appointment.urgency !== "EMERGENCY") {
    throw new Error("Emergency notifier accepts emergency appointments only");
  }
}

module.exports = { EmergencyAppointmentNotifier };
