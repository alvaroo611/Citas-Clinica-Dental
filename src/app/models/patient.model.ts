export class Patient {
  name: string;
  lastName: string;
  dni: string;
  phone: string;
  birthDate: Date;

  constructor(
    name: string,
    lastName: string,
    dni: string,
    phone: string,
    birthDate: Date
  ) {
    this.name = name;
    this.lastName = lastName;
    this.dni = dni;
    this.phone = phone;
    this.birthDate = birthDate;
  }
}
