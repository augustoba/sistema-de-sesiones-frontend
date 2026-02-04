export interface Patient {
  id: string
  nombre: string
  apellido: string
  fechaNacimiento: string
  genero: 'masculino' | 'femenino' | 'otro'
  documento: string
  telefono: string
  email: string
  direccion: string
  ciudad: string
  pais: string
  fechaRegistro: string
  historialMedico?: string
  alergias?: string
  medicamentosActuales?: string
}
