// pacienteService.ts completo
import api from './api';

export interface Paciente {
  id?: number;
  nombre: string;
  apellido: string;
  dni: number;
  direccion?: string;
  email?: string;
  telefono?: number;
  fechaNacimiento?: string | null;
  estado?: boolean;
  sesionList?: any[];
  fechaCreacion?: string;
  fechaActualizacion?: string;
  nombreCompleto?: string;
  sexo?: {
    id: number;
    tipo: string;
    activo?: boolean;
    fechaCreacion?: string;
    fechaActualizacion?: string;
  };
  edad?: number;
  escuela?: {
    id: number;
    nombre: string;
    direccion?: string;
    telefono?: string;
    email?: string;
    activo?: boolean;
  };
}

export interface Sexo {
  id: number;
  tipo: string;
  activo?: boolean;
  fechaCreacion?: string;
  fechaActualizacion?: string;
}

export interface Escuela {
  id: number;
  nombre: string;
  direccion?: string;
  telefono?: string;
  email?: string;
  activo?: boolean;
}

export interface PacienteMetrics {
  totalSesiones: number;
  sesionesAsistidas: number;
  sesionesFaltadas: number;
  porcentajeAsistencia: number;
  sesionesMesActual: number;
  sesionesAnioActual: number;
  ultimaSesion?: string;
  proximaSesion?: string;
}

export interface Sesion {
  id?: number;
  paciente?: Paciente;
  fechaSesion: string;
  horaInicio: string;
  duracionMinutos: number;
  informeSesion?: string;
  asistencia: boolean;
  enHorario: boolean;
  fechaActualizacion?: string;
  fechaRegistro?: string;
}

export interface SesionCreate {
  pacienteId: number;
  fechaSesion: string;
  horaInicio: string;
  duracionMinutos: number;
  informeSesion?: string;
  asistencia: boolean;
  enHorario: boolean;
}

class PacienteService {
  // Obtener todos los pacientes
  async getPatients(): Promise<Paciente[]> {
    const response = await api.get<Paciente[]>('/pacientes');
    return response.data;
  }

  // Obtener un paciente por ID
  async getPatientById(id: number): Promise<Paciente> {
    const response = await api.get<Paciente>(`/pacientes/${id}`);
    return response.data;
  }

  // Buscar pacientes por término
  async searchPatients(termino: string): Promise<Paciente[]> {
    const response = await api.get<Paciente[]>(`/pacientes/buscar?termino=${termino}`);
    return response.data;
  }

  // Buscar paciente por DNI
  async getPatientByDni(dni: number): Promise<Paciente> {
    const response = await api.get<Paciente>(`/pacientes/por-dni/${dni}`);
    return response.data;
  }

  // Crear un nuevo paciente
  async createPatient(paciente: Omit<Paciente, 'id'>): Promise<Paciente> {
    const response = await api.post<Paciente>('/pacientes', paciente);
    return response.data;
  }

  // Actualizar un paciente existente
  async updatePatient(id: number, paciente: Partial<Paciente>): Promise<Paciente> {
    const response = await api.put<Paciente>(`/pacientes/${id}`, paciente);
    return response.data;
  }

  // Eliminar un paciente
  async deletePatient(id: number): Promise<{ success: boolean }> {
    await api.delete(`/pacientes/${id}`);
    return { success: true };
  }

  // Obtener lista de sexos
  async getSexos(): Promise<Sexo[]> {
    const response = await api.get<Sexo[]>('/sexo');
    return response.data;
  }

  // Obtener lista de escuelas
  async getEscuelas(): Promise<Escuela[]> {
    const response = await api.get<Escuela[]>('/escuela');
    return response.data;
  }

  // Obtener métricas de un paciente
  async getPacienteMetrics(pacienteId: number): Promise<PacienteMetrics> {
    const response = await api.get<PacienteMetrics>(`/pacientes/${pacienteId}/metricas`);
    return response.data;
  }

  // Obtener sesiones de un paciente
  async getSesionesByPacienteId(pacienteId: number): Promise<Sesion[]> {
    const response = await api.get<Sesion[]>(`/sesion/paciente/${pacienteId}`);
    return response.data;
  }

  // Crear nueva sesión
  async createSesion(sesion: SesionCreate): Promise<Sesion> {
    const response = await api.post<Sesion>('/sesiones', sesion);
    return response.data;
  }

  // Actualizar sesión
  async updateSesion(id: number, sesion: Partial<Sesion>): Promise<Sesion> {
    const response = await api.put<Sesion>(`/sesiones/${id}`, sesion);
    return response.data;
  }

  // Eliminar sesión
  async deleteSesion(id: number): Promise<{ success: boolean }> {
    await api.delete(`/sesiones/${id}`);
    return { success: true };
  }

  // Obtener sesión por ID
  async getSesionById(id: number): Promise<Sesion> {
    const response = await api.get<Sesion>(`/sesiones/${id}`);
    return response.data;
  }
}

export const pacienteService = new PacienteService();