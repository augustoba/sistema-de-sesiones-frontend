// src/components/PatientDetail.tsx
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, ArrowLeft, Calendar, TrendingUp, CheckCircle, XCircle, Activity } from 'lucide-react';
import { pacienteService, Paciente, Sexo, Escuela, PacienteMetrics } from '../services/pacienteService';

export function PatientDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sexos, setSexos] = useState<Sexo[]>([]);
  const [escuelas, setEscuelas] = useState<Escuela[]>([]);
  const [loadingSelects, setLoadingSelects] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  const [paciente, setPaciente] = useState<Paciente>({
    nombre: '',
    apellido: '',
    dni: 0,
    direccion: '',
    email: '',
    telefono: 0,
    fechaNacimiento: '',
    estado: true,
    edad: 0,
  });

  const [metrics, setMetrics] = useState<PacienteMetrics | null>(null);

  useEffect(() => {
    const cargarDatosIniciales = async () => {
      try {
        setLoadingSelects(true);
        const [sexosData, escuelasData] = await Promise.all([
          pacienteService.getSexos(),
          pacienteService.getEscuelas()
        ]);
        setSexos(sexosData);
        setEscuelas(escuelasData);
      } catch (err) {
        setError('Error al cargar los datos iniciales');
        console.error(err);
      } finally {
        setLoadingSelects(false);
      }
    };

    cargarDatosIniciales();
  }, []);

  useEffect(() => {
    if (id) {
      const cargarPaciente = async () => {
        try {
          setLoading(true);
          const [data] = await Promise.all([
            pacienteService.getPatientById(parseInt(id))
          ]);
          setPaciente(data);
          
          // Datos de ejemplo para métricas mientras no hay endpoint
          const exampleMetrics: PacienteMetrics = {
            totalSesiones: 12,
            sesionesAsistidas: 10,
            sesionesFaltadas: 2,
            porcentajeAsistencia: 83.3,
            sesionesMesActual: 3,
            sesionesAnioActual: 12,
            ultimaSesion: "2026-02-02T10:00:00.000Z",
            proximaSesion: "2026-02-09T10:00:00.000Z"
          };
          setMetrics(exampleMetrics);
          
          // Intentar cargar métricas reales (esto fallará pero no romperá la app)
          try {
            const metricsData = await pacienteService.getPacienteMetrics(parseInt(id));
            setMetrics(metricsData);
          } catch (metricsErr) {
            console.log('Usando métricas de ejemplo - endpoint no disponible aún');
          }
        } catch (err) {
          setError('Error al cargar el paciente');
          console.error(err);
        } finally {
          setLoading(false);
        }
      };
      cargarPaciente();
    }
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const target = e.target as HTMLInputElement;
      setPaciente(prev => ({
        ...prev,
        [name]: target.checked,
      }));
    } else if (name === 'dni' || name === 'telefono' || name === 'edad') {
      setPaciente(prev => ({
        ...prev,
        [name]: value ? parseInt(value) : undefined,
      }));
    } else if (name === 'sexo') {
      setPaciente(prev => ({
        ...prev,
        sexo: value ? { id: parseInt(value), tipo: '' } : undefined,
      }));
    } else if (name === 'escuela') {
      setPaciente(prev => ({
        ...prev,
        escuela: value ? { id: parseInt(value), nombre: '' } : undefined,
      }));
    } else {
      setPaciente(prev => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      await pacienteService.updatePatient(parseInt(id!), paciente);
      setIsEditing(false);
    } catch (err) {
      setError('Error al guardar el paciente');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loadingSelects) return <div className="p-4 text-center">Cargando datos...</div>;
  if (loading) return <div className="p-4 text-center">Cargando...</div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center">
            <button
              onClick={() => navigate('/')}
              className="mr-4 text-gray-500 hover:text-gray-700"
            >
              <ArrowLeft className="h-6 w-6" />
            </button>
            <h2 className="text-2xl font-bold text-gray-900">
              Detalles del Paciente
            </h2>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => navigate(`/pacientes/${id}/sesiones`)}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700"
            >
              <Calendar className="h-4 w-4 mr-2" />
              Sesiones
            </button>
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
              >
                Editar
              </button>
            ) : (
              <button
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                Cancelar
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-100 text-red-700 rounded">
            {error}
          </div>
        )}

        {isEditing ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Datos Personales</h3>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Nombre *
                </label>
                <input
                  type="text"
                  name="nombre"
                  value={paciente.nombre}
                  onChange={handleChange}
                  required
                  maxLength={50}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Apellido *
                </label>
                <input
                  type="text"
                  name="apellido"
                  value={paciente.apellido}
                  onChange={handleChange}
                  required
                  maxLength={50}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  DNI *
                </label>
                <input
                  type="number"
                  name="dni"
                  value={paciente.dni || ''}
                  onChange={handleChange}
                  required
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Sexo
                </label>
                <select
                  name="sexo"
                  value={paciente.sexo?.id || ''}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                >
                  <option value="">Seleccionar...</option>
                  {sexos.map((sexo) => (
                    <option key={sexo.id} value={sexo.id}>
                      {sexo.tipo}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Edad
                </label>
                <input
                  type="number"
                  name="edad"
                  value={paciente.edad || ''}
                  onChange={handleChange}
                  min="0"
                  max="150"
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Fecha de Nacimiento
                </label>
                <input
                  type="date"
                  name="fechaNacimiento"
                  value={paciente.fechaNacimiento?.toString().split('T')[0] || ''}
                  onChange={handleChange}
                  max={new Date().toISOString().split('T')[0]}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />
              </div>

              <div className="sm:col-span-2">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Contacto</h3>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Teléfono
                </label>
                <input
                  type="tel"
                  name="telefono"
                  value={paciente.telefono || ''}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={paciente.email || ''}
                  onChange={handleChange}
                  maxLength={100}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700">
                  Dirección
                </label>
                <input
                  type="text"
                  name="direccion"
                  value={paciente.direccion || ''}
                  onChange={handleChange}
                  maxLength={200}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />
              </div>

              <div className="sm:col-span-2">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Información Adicional</h3>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Escuela
                </label>
                <select
                  name="escuela"
                  value={paciente.escuela?.id || ''}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                >
                  <option value="">Seleccionar...</option>
                  {escuelas.map((escuela) => (
                    <option key={escuela.id} value={escuela.id}>
                      {escuela.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="estado"
                  name="estado"
                  checked={paciente.estado}
                  onChange={handleChange}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label
                  htmlFor="estado"
                  className="ml-2 block text-sm text-gray-700"
                >
                  Paciente activo
                </label>
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
              >
                <Save className="h-4 w-4 mr-2" />
                {loading ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Datos Personales</h3>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-500">Nombre</p>
                <p className="text-sm text-gray-900">{paciente.nombre}</p>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-500">Apellido</p>
                <p className="text-sm text-gray-900">{paciente.apellido}</p>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-500">DNI</p>
                <p className="text-sm text-gray-900">{paciente.dni}</p>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-500">Sexo</p>
                <p className="text-sm text-gray-900">{paciente.sexo?.tipo}</p>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-500">Edad</p>
                <p className="text-sm text-gray-900">{paciente.edad}</p>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-500">Fecha de Nacimiento</p>
                <p className="text-sm text-gray-900">
                  {paciente.fechaNacimiento ? new Date(paciente.fechaNacimiento).toLocaleDateString() : 'No especificada'}
                </p>
              </div>

              <div className="sm:col-span-2">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Contacto</h3>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-500">Teléfono</p>
                <p className="text-sm text-gray-900">
                  {paciente.telefono ? (
                    <a
                      href={`https://web.whatsapp.com/send?phone=${paciente.telefono}&text=Hola ${paciente.nombre} ${paciente.apellido},`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-green-600 hover:text-green-800 underline flex items-center"
                    >
                      <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.149-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414-.074-.123-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                      </svg>
                      {paciente.telefono}
                    </a>
                  ) : (
                    'No especificado'
                  )}
                </p>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-500">Email</p>
                <p className="text-sm text-gray-900">{paciente.email || 'No especificado'}</p>
              </div>

              <div className="sm:col-span-2">
                <p className="text-sm font-medium text-gray-500">Dirección</p>
                <p className="text-sm text-gray-900">{paciente.direccion || 'No especificada'}</p>
              </div>

              <div className="sm:col-span-2">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Información Adicional</h3>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-500">Escuela</p>
                <p className="text-sm text-gray-900">{paciente.escuela?.nombre || 'No especificada'}</p>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-500">Estado</p>
                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                  paciente.estado 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {paciente.estado ? 'Activo' : 'Inactivo'}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}