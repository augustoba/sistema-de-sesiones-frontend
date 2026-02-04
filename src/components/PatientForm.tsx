// PatientForm.tsx
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, X } from 'lucide-react';
import { pacienteService, Paciente, Sexo, Escuela } from '../services/pacienteService';

export function PatientForm() {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sexos, setSexos] = useState<Sexo[]>([]);
  const [escuelas, setEscuelas] = useState<Escuela[]>([]);
  const [loadingSelects, setLoadingSelects] = useState(true);

  const [paciente, setPaciente] = useState<Omit<Paciente, 'id'>>({
    nombre: '',
    apellido: '',
    dni: 0,
    direccion: '',
    email: '',
    telefono: 0,
    fechaNacimiento: '',
    estado: true,
    sexo: undefined,
    edad: undefined,
    escuela: undefined,
  });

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
          const data = await pacienteService.getPatientById(parseInt(id));
          setPaciente(data);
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
    } else if (name === 'dni' || name === 'telefono' || name === 'sexo' || name === 'edad' || name === 'escuela') {
      setPaciente(prev => ({
        ...prev,
        [name]: value ? parseInt(value) : undefined,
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
      if (id) {
        await pacienteService.updatePatient(parseInt(id), paciente);
      } else {
        await pacienteService.createPatient(paciente);
      }
      navigate('/');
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
          <h2 className="text-2xl font-bold text-gray-900">
            {id ? 'Editar Paciente' : 'Nuevo Paciente'}
          </h2>
          <button
            onClick={() => navigate('/')}
            className="text-gray-500 hover:text-gray-700"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-100 text-red-700 rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {/* Datos Personales */}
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

            {/* Contacto */}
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

            {/* Información Adicional */}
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

            {id && (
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
            )}
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Cancelar
            </button>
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
      </div>
    </div>
  );
}