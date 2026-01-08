import { v4 as uuidv4 } from 'uuid';
import { Patient } from './patient.model';

export class Appointment {
  id: string;
  dateTime: Date;
  patient: Patient;
  observations?: string;

  constructor(dateTime: Date, patient: Patient, observations?: string) {
    this.id = uuidv4(); // ✅ ID único garantizado
    this.dateTime = dateTime;
    this.patient = patient;
    this.observations = observations;
  }
}
