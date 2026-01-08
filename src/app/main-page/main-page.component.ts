import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialog, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { Router, RouterModule } from '@angular/router';

import { AppointmentFormComponent } from './appointment-form/appointment-form.component';
import { Appointment } from '../models/appointment.model';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
@Component({
  selector: 'app-main-page',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule, // ✅ AQUÍ ESTÁ LA CLAVE
    RouterModule,
    MatIconModule,     // ✅ NECESARIO
    MatButtonModule    // ✅ NECESARIO
  
  ],
  templateUrl: './main-page.component.html',
  styleUrls: ['./main-page.component.css']
})
export class MainPageComponent implements OnInit {

  appointments: Appointment[] = [];
  filteredAppointments: Appointment[] = [];
  dialogRefCreate: MatDialogRef<AppointmentFormComponent> | null = null;
  dialogRefEdit: MatDialogRef<AppointmentFormComponent> | null = null;

  constructor(
    private dialog: MatDialog, // ✅ ahora sí funciona
    private router: Router
  ) {}

  ngOnInit(): void {
    this.fetchAppointments();
  }
   /** Obtiene todas las citas desde localStorage */
  fetchAppointments() {
    const storedAppointments = localStorage.getItem('appointments');
    this.appointments = storedAppointments ? JSON.parse(storedAppointments) : [];
    this.filteredAppointments = [...this.appointments]; // inicialmente todas
  }

  /** Filtra citas por nombre, apellidos o DNI del paciente */
  onSearch(event: any) {
    const query = event.target.value.toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    if (query) {
      this.filteredAppointments = this.appointments.filter(app =>
        app.patient.name.toLowerCase().includes(query) ||
        app.patient.lastName.toLowerCase().includes(query) ||
        app.patient.dni.toLowerCase().includes(query)
      );
    } else {
      this.filteredAppointments = [...this.appointments];
    }
  }

  /** Abre diálogo para crear nueva cita */
  openCreateAppointmentDialog() {
    this.dialogRefCreate = this.dialog.open(AppointmentFormComponent, {
      width: '60vw',
      maxWidth: '460px',
      minWidth: '300px',
      maxHeight: '500px',
      height: '70vh',
      panelClass: 'custom-modal'
    });

    this.dialogRefCreate.afterClosed().subscribe((appointment: Appointment) => {
    if (appointment) {
      this.fetchAppointments(); // Actualiza lista
    }
  });
  }

  /** Abre diálogo para editar cita existente */
  openEditAppointmentDialog(appointment: Appointment) {
    this.dialogRefEdit = this.dialog.open(AppointmentFormComponent, {
      width: '60vw',
      maxWidth: '460px',
      minWidth: '300px',
      maxHeight: '500px',
      height: '70vh',
      panelClass: 'custom-modal',
      data: appointment
    });

    
  this.dialogRefEdit.afterClosed().subscribe((updated: Appointment) => {
    if (updated) {
      this.fetchAppointments(); // Actualiza lista
    }
  });
  }
  /** Eliminar cita por id */
deleteAppointment(id: string) {
  // Leer citas actuales de localStorage
  const storedAppointments = localStorage.getItem('appointments');
  let appointments: Appointment[] = storedAppointments ? JSON.parse(storedAppointments) : [];

  // Filtrar la cita que no queremos eliminar
  appointments = appointments.filter(app => app.id !== id);

  // Guardar de nuevo en localStorage
  localStorage.setItem('appointments', JSON.stringify(appointments));

  // Actualizar listas en la vista
  this.fetchAppointments();
}

  /** Cierra la pestaña y vuelve a panel principal */
  closeTab() {
    this.router.navigate(['/reception']);
  }
}
