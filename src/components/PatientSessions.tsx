// src/components/PatientSessions.tsx
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Calendar, Clock, FileText, Trash2, Edit, X, TrendingUp, CheckCircle, XCircle, Activity } from 'lucide-react';
import { pacienteService, Paciente, Sesion, SesionCreate, PacienteMetrics } from '../services/pacienteService';

export function PatientSessions() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [paciente, setPaciente] = useState<Paciente | null>(null);
  const [sesiones, setSesiones] = useState<Sesion[]>([]);
  const [metrics, setMetrics] = useState<PacienteMetrics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingSesion, setEditingSesion] = useState<Sesion | null>(null);
  const [selectedInforme, setSelectedInforme] = useState<string | null>(null);

  const [formData, setFormData] = useState<SesionCreate>({
    pacienteId: parseInt(id!),
    fechaSesion: '',
    horaInicio: '',
    duracionMinutos: 60,
    informeSesion: '',
    asistencia: true,
    enHorario: true,
  });

  // Función para truncar texto
  const truncateText = (text: string, maxLength: number = 100) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        setLoading(true);
        const [pacienteData] = await Promise.all([
          pacienteService.getPatientById(parseInt(id!))
        ]);
        setPaciente(pacienteData);
        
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
          const metricsData = await pacienteService.getPacienteMetrics(parseInt(id!));
          setMetrics(metricsData);
        } catch (metricsErr) {
          console.log('Usando métricas de ejemplo - endpoint no disponible aún');
        }
        
        // Usar las sesiones del paciente si vienen en la respuesta
        if (pacienteData.sesionList && pacienteData.sesionList.length > 0) {
          setSesiones(pacienteData.sesionList);
        } else {
          // Si no vienen en la respuesta, llamar al endpoint específico
          try {
            const sesionesData = await pacienteService.getSesionesByPacienteId(parseInt(id!));
            // Manejar ambos casos: array directo o propiedad data
            const sesionesArray = Array.isArray(sesionesData) ? sesionesData : (sesionesData as any)?.data || [];
            setSesiones(sesionesArray);
          } catch (sesionErr) {
            console.warn('No se pudieron cargar las sesiones desde el endpoint específico:', sesionErr);
            setSesiones([]);
          }
        }
      } catch (err) {
        setError('Error al cargar los datos');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    cargarDatos();
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const target = e.target as HTMLInputElement;
      setFormData(prev => ({
        ...prev,
        [name]: target.checked,
      }));
    } else if (name === 'duracionMinutos') {
      setFormData(prev => ({
        ...prev,
        [name]: parseInt(value) || 0,
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      if (editingSesion) {
        await pacienteService.updateSesion(editingSesion.id!, formData);
      } else {
        await pacienteService.createSesion(formData);
      }
      
      // Recargar datos del paciente y métricas
      const [pacienteData, metricsData] = await Promise.all([
        pacienteService.getPatientById(parseInt(id!)),
        pacienteService.getPacienteMetrics(parseInt(id!))
      ]);
      setPaciente(pacienteData);
      setMetrics(metricsData);
      
      // Usar las sesiones del paciente si vienen en la respuesta
      if (pacienteData.sesionList && pacienteData.sesionList.length > 0) {
        setSesiones(pacienteData.sesionList);
      } else {
        // Si no vienen en la respuesta, llamar al endpoint específico
        try {
          const sesionesData = await pacienteService.getSesionesByPacienteId(parseInt(id!));
          const sesionesArray = Array.isArray(sesionesData) ? sesionesData : (sesionesData as any)?.data || [];
          setSesiones(sesionesArray);
        } catch (sesionErr) {
          console.warn('No se pudieron recargar las sesiones:', sesionErr);
        }
      }
      
      // Resetear formulario
      setFormData({
        pacienteId: parseInt(id!),
        fechaSesion: '',
        horaInicio: '',
        duracionMinutos: 60,
        informeSesion: '',
        asistencia: true,
        enHorario: true,
      });
      setShowForm(false);
      setEditingSesion(null);
    } catch (err) {
      setError('Error al guardar la sesión');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (sesion: Sesion) => {
    setEditingSesion(sesion);
    setFormData({
      pacienteId: parseInt(id!),
      fechaSesion: sesion.fechaSesion?.split('T')[0] || '',
      horaInicio: sesion.horaInicio || '',
      duracionMinutos: sesion.duracionMinutos || 60,
      informeSesion: sesion.informeSesion || '',
      asistencia: sesion.asistencia || true,
      enHorario: sesion.enHorario || true,
    });
    setShowForm(true);
  };

  const handleDelete = async (sesionId: number) => {
    if (window.confirm('¿Está seguro de que desea eliminar esta sesión?')) {
      try {
        await pacienteService.deleteSesion(sesionId);
        setSesiones(sesiones.filter(s => s.id !== sesionId));
        
        // Recargar métricas
        const metricsData = await pacienteService.getPacienteMetrics(parseInt(id!));
        setMetrics(metricsData);
      } catch (err) {
        setError('Error al eliminar la sesión');
        console.error(err);
      }
    }
  };

  if (loading) return <div className="p-4 text-center">Cargando...</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="bg-white shadow-sm border-b border-gray-200 rounded-t-lg p-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <button
                onClick={() => navigate(`/pacientes/${id}`)}
                className="mr-4 text-gray-500 hover:text-gray-700 transition-colors"
              >
                <ArrowLeft className="h-6 w-6" />
              </button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Sesiones del Paciente</h1>
                <p className="text-lg text-gray-600 mt-1">
                  {paciente?.nombreCompleto || `${paciente?.nombre} ${paciente?.apellido}`}
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowForm(true)}
              className="inline-flex items-center px-6 py-3 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
            >
              <Plus className="h-5 w-5 mr-2" />
              Nueva Sesión
            </button>
          </div>
        </div>

        <div className="flex gap-6">
          {/* Contenido Principal */}
          <div className="flex-1">
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
                {error}
              </div>
            )}

            {/* Formulario */}
            {showForm && (
              <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6 shadow-sm">
                <div className="border-b border-gray-200 pb-4 mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">
                    {editingSesion ? 'Editar Sesión' : 'Nueva Sesión'}
                  </h2>
                </div>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Fecha de Sesión *
                      </label>
                      <input
                        type="date"
                        name="fechaSesion"
                        value={formData.fechaSesion}
                        onChange={handleChange}
                        required
                        min={new Date().toISOString().split('T')[0]}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Hora de Inicio *
                      </label>
                      <input
                        type="time"
                        name="horaInicio"
                        value={formData.horaInicio}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Duración (minutos) *
                      </label>
                      <input
                        type="number"
                        name="duracionMinutos"
                        value={formData.duracionMinutos}
                        onChange={handleChange}
                        required
                        min="15"
                        max="240"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                      />
                    </div>

                    <div className="flex items-center space-x-6">
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          id="asistencia"
                          name="asistencia"
                          checked={formData.asistencia}
                          onChange={handleChange}
                          className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                        />
                        <label htmlFor="asistencia" className="ml-2 block text-sm text-gray-700">
                          Asistió
                        </label>
                      </div>

                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          id="enHorario"
                          name="enHorario"
                          checked={formData.enHorario}
                          onChange={handleChange}
                          className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                        />
                        <label htmlFor="enHorario" className="ml-2 block text-sm text-gray-700">
                          En horario
                        </label>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Informe de Sesión
                    </label>
                    <textarea
                      name="informeSesion"
                      value={formData.informeSesion}
                      onChange={handleChange}
                      rows={6}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors resize-none"
                      placeholder="Detalles de la sesión..."
                    />
                  </div>

                  <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                    <button
                      type="button"
                      onClick={() => {
                        setShowForm(false);
                        setEditingSesion(null);
                      }}
                      className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                    >
                      {loading ? 'Guardando...' : 'Guardar'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Lista de Sesiones */}
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
              <div className="border-b border-gray-200 p-6">
                <h2 className="text-xl font-semibold text-gray-900">Historial de Sesiones</h2>
              </div>
              
              {sesiones.length > 0 ? (
                <div className="divide-y divide-gray-200">
                  {sesiones.map((sesion) => (
                    <div key={sesion.id} className="p-6 hover:bg-gray-50 transition-colors">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center space-x-6 mb-4">
                            <div className="flex items-center text-sm text-gray-600">
                              <Calendar className="h-4 w-4 mr-2 text-indigo-500" />
                              <span className="font-medium">
                                {sesion.fechaSesion ? new Date(sesion.fechaSesion).toLocaleDateString('es-AR', {
                                  day: '2-digit',
                                  month: '2-digit',
                                  year: 'numeric'
                                }) : 'Sin fecha'}
                              </span>
                            </div>
                            <div className="flex items-center text-sm text-gray-600">
                              <Clock className="h-4 w-4 mr-2 text-indigo-500" />
                              <span className="font-medium">
                                {sesion.horaInicio || 'Sin hora'} ({sesion.duracionMinutos} min)
                              </span>
                            </div>
                          </div>
                          
                          {sesion.informeSesion && (
                            <div className="mb-4">
                              <div className="flex items-center text-sm text-gray-600 mb-2">
                                <FileText className="h-4 w-4 mr-2 text-indigo-500" />
                                <span className="font-medium">Informe</span>
                              </div>
                              <p 
                                className="text-sm text-gray-700 cursor-pointer hover:text-indigo-600 line-clamp-2 bg-gray-50 p-3 rounded border border-gray-200 transition-colors"
                                onClick={() => setSelectedInforme(sesion.informeSesion!)}
                                title="Click para ver el informe completo"
                              >
                                {truncateText(sesion.informeSesion, 120)}
                              </p>
                            </div>
                          )}

                          <div className="flex items-center space-x-4">
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                              sesion.asistencia 
                                ? 'bg-green-100 text-green-800 border border-green-200' 
                                : 'bg-red-100 text-red-800 border border-red-200'
                            }`}>
                              {sesion.asistencia ? (
                                <>
                                  <CheckCircle className="h-3 w-3 mr-1" />
                                  Asistió
                                </>
                              ) : (
                                <>
                                  <XCircle className="h-3 w-3 mr-1" />
                                  No asistió
                                </>
                              )}
                            </span>
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                              sesion.enHorario 
                                ? 'bg-blue-100 text-blue-800 border border-blue-200' 
                                : 'bg-yellow-100 text-yellow-800 border border-yellow-200'
                            }`}>
                              {sesion.enHorario ? 'En horario' : 'Fuera de horario'}
                            </span>
                          </div>
                        </div>

                        <div className="flex space-x-2 ml-6">
                          <button
                            onClick={() => handleEdit(sesion)}
                            className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                            title="Editar"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => sesion.id && handleDelete(sesion.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Eliminar"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Calendar className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                  <p className="text-gray-500 text-lg">No hay sesiones registradas</p>
                </div>
              )}
            </div>
          </div>

          {/* Métricas Sidebar */}
          <div className="w-80">
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm sticky top-6">
              <div className="border-b border-gray-200 p-6">
                <div className="flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2 text-indigo-600" />
                  <h2 className="text-xl font-semibold text-gray-900">Métricas</h2>
                </div>
              </div>
              
              {metrics && (
                <div className="p-6 space-y-6">
                  {/* Total de Sesiones */}
                  <div className="bg-indigo-50 rounded-lg p-4 border border-indigo-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <Activity className="h-8 w-8 text-indigo-600 mr-3" />
                        <div>
                          <p className="text-sm text-indigo-600 font-medium">Total Sesiones</p>
                          <p className="text-2xl font-bold text-indigo-900">{metrics.totalSesiones}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Asistencia */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                      <div className="flex items-center">
                        <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                        <span className="text-sm font-medium text-green-800">Asistencias</span>
                      </div>
                      <span className="text-lg font-bold text-green-900">{metrics.sesionesAsistidas}</span>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
                      <div className="flex items-center">
                        <XCircle className="h-5 w-5 text-red-600 mr-2" />
                        <span className="text-sm font-medium text-red-800">Inasistencias</span>
                      </div>
                      <span className="text-lg font-bold text-red-900">{metrics.sesionesFaltadas}</span>
                    </div>

                    <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700">Porcentaje Asistencia</span>
                        <span className="text-lg font-bold text-gray-900">{metrics.porcentajeAsistencia}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-green-400 to-green-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${metrics.porcentajeAsistencia}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Estadísticas de Tiempo */}
                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Estadísticas de Tiempo</h3>
                    
                    <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-blue-800">Sesiones este mes</span>
                        <span className="text-lg font-bold text-blue-900">{metrics.sesionesMesActual}</span>
                      </div>
                    </div>

                    <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-purple-800">Sesiones este año</span>
                        <span className="text-lg font-bold text-purple-900">{metrics.sesionesAnioActual}</span>
                      </div>
                    </div>
                  </div>

                  {/* Fechas Importantes */}
                  {(metrics.ultimaSesion || metrics.proximaSesion) && (
                    <div className="space-y-3">
                      <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Fechas Importantes</h3>
                      
                      {metrics.ultimaSesion && (
                        <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                          <p className="text-xs text-gray-500 mb-1">Última sesión</p>
                          <p className="text-sm font-medium text-gray-900">
                            {new Date(metrics.ultimaSesion).toLocaleDateString('es-AR', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric'
                            })}
                          </p>
                        </div>
                      )}

                      {metrics.proximaSesion && (
                        <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                          <p className="text-xs text-yellow-600 mb-1">Próxima sesión</p>
                          <p className="text-sm font-medium text-yellow-900">
                            {new Date(metrics.proximaSesion).toLocaleDateString('es-AR', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric'
                            })}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Modal para ver el informe completo */}
        {selectedInforme && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl max-w-3xl w-full max-h-[85vh] overflow-hidden shadow-2xl">
              <div className="flex justify-between items-center p-6 border-b border-gray-200 bg-gray-50">
                <h3 className="text-xl font-semibold text-gray-900">Informe Completo de la Sesión</h3>
                <button
                  onClick={() => setSelectedInforme(null)}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
              <div className="p-6 overflow-y-auto max-h-[65vh]">
                <div className="prose prose-sm max-w-none">
                  <p className="text-gray-700 whitespace-pre-wrap leading-relaxed text-base">
                    {selectedInforme}
                  </p>
                </div>
              </div>
              <div className="flex justify-end p-6 border-t border-gray-200 bg-gray-50">
                <button
                  onClick={() => setSelectedInforme(null)}
                  className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
