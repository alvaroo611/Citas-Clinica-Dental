import { Component, Inject } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Appointment } from '../../models/appointment.model';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';


@Component({
  selector: 'app-appointment-form',
  templateUrl: './appointment-form.component.html',
  styleUrls: ['./appointment-form.component.css'],
  standalone: true,
   imports: [
    CommonModule,
    ReactiveFormsModule,
    MatIconModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule
  ],
})
export class AppointmentFormComponent {
  form: FormGroup;
  isEditMode = false;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<AppointmentFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data?: Appointment
  ) {
    this.isEditMode = !!data;

     this.form = this.fb.group({
      patientName: [
        data?.patient?.name || '', 
        [Validators.required, Validators.maxLength(50)]
      ],
      patientLastName: [
        data?.patient?.lastName || '', 
        [Validators.required, Validators.maxLength(50)]
      ],
      patientDNI: [
        data?.patient?.dni || '', 
        [Validators.required, this.dniValidator]
      ],
      patientPhone: [
        data?.patient?.phone || '', 
        [Validators.required, Validators.pattern(/^\d{9}$/)]
      ],
      patientBirthDate: [
        data?.patient?.birthDate || '', 
        Validators.required
      ],
      dateTime: [
        data?.dateTime || '', 
        [Validators.required, this.duplicateAppointmentValidator.bind(this)]
      ],
      observations: [
        data?.observations || '', 
        Validators.maxLength(200)
      ]
    });
  }

 save() {
  if (this.form.valid) {
    const newAppointment: Appointment = {
      ...this.data,
      id: this.data?.id || this.generateId(), // ✅ asigna un id nuevo si no existe
      patient: {
        name: this.form.value.patientName,
        lastName: this.form.value.patientLastName,
        dni: this.form.value.patientDNI,
        phone: this.form.value.patientPhone,
        birthDate: this.form.value.patientBirthDate
      },
      dateTime: this.form.value.dateTime,
      observations: this.form.value.observations
    };

    console.log('📌 Nueva cita a guardar:', newAppointment);

    // Leer citas actuales de localStorage
    const storedAppointments = localStorage.getItem('appointments');
    let appointments: Appointment[] = storedAppointments ? JSON.parse(storedAppointments) : [];
    console.log('📌 Citas actuales en localStorage:', appointments);

    if (this.isEditMode && this.data?.id) {
      // Editar cita existente usando el id
      const index = appointments.findIndex(app => app.id === this.data!.id);
      console.log('📌 Índice encontrado para edición:', index);
      if (index !== -1) {
        appointments[index] = newAppointment;
        console.log('✅ Cita actualizada:', appointments[index]);
      } else {
        appointments.push(newAppointment); // fallback por si no encuentra
        console.log('⚠️ No se encontró cita para editar, se añadió como nueva');
      }
    } else {
      // Crear nueva cita
      appointments.push(newAppointment);
      console.log('✅ Nueva cita añadida');
    }

    // Guardar el array actualizado en localStorage
    localStorage.setItem('appointments', JSON.stringify(appointments));
    console.log('💾 Citas guardadas en localStorage:', appointments);

    // Cerrar el modal pasando la cita creada/actualizada
    this.dialogRef.close(newAppointment);
  } else {
    console.warn('⚠️ El formulario no es válido, no se puede guardar la cita');
  }
}

/** Generador simple de ID único */
private generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}
  private dniValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value?.toUpperCase() || '';
    const dniRegex = /^\d{8}[A-Z]$/;
    if (!dniRegex.test(value)) {
      return { invalidDNI: true };
    }
    return null;
  }

  /** Validador para no permitir citas duplicadas en la misma fecha y hora */
  private duplicateAppointmentValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    if (!value) return null;

    const storedAppointments = localStorage.getItem('appointments');
    const appointments: Appointment[] = storedAppointments ? JSON.parse(storedAppointments) : [];

    const duplicate = appointments.some(app => 
      app.dateTime === value && app.id !== this.data?.id
    );

    return duplicate ? { duplicateDateTime: true } : null;
  }


  cancel() {
    this.dialogRef.close();
  }
}
