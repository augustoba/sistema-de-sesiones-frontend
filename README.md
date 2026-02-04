# Sistema de Registro de Pacientes

Una aplicación web moderna para el registro y gestión de pacientes, construida con React, TypeScript y Tailwind CSS.

## Características

- ✅ Registro de nuevos pacientes con validación de formularios
- ✅ Lista de pacientes con búsqueda y filtrado
- ✅ Edición y eliminación de pacientes
- ✅ Diseño responsive y moderno
- ✅ Almacenamiento local de datos (localStorage)
- ✅ Navegación entre páginas
- ✅ Validación con Zod y React Hook Form

## Tecnologías Utilizadas

- **React 18** - Biblioteca principal de UI
- **TypeScript** - Tipado estático
- **Vite** - Herramienta de build y desarrollo
- **Tailwind CSS** - Framework de CSS
- **React Router DOM** - Navegación
- **React Hook Form** - Gestión de formularios
- **Zod** - Validación de esquemas
- **Lucide React** - Iconos

## Instalación

1. Clona el repositorio:
```bash
git clone <repository-url>
cd sistema-registro-pacientes
```

2. Instala las dependencias:
```bash
npm install
```

3. Inicia el servidor de desarrollo:
```bash
npm run dev
```

4. Abre tu navegador en `http://localhost:5173`

## Scripts Disponibles

- `npm run dev` - Inicia el servidor de desarrollo
- `npm run build` - Construye la aplicación para producción
- `npm run preview` - Previsualiza la construcción de producción
- `npm run lint` - Ejecuta el linter

## Estructura del Proyecto

```
src/
├── components/
│   ├── Layout.tsx          # Layout principal con navegación
│   ├── PatientForm.tsx     # Formulario de registro/edición
│   └── PatientList.tsx     # Lista de pacientes
├── types/
│   └── patient.ts          # Tipos de datos de paciente
├── utils/
│   └── cn.ts               # Utilidad para clases CSS
├── App.tsx                 # Componente principal
├── main.tsx               # Punto de entrada
└── index.css              # Estilos globales
```

## Funcionalidades

### Registro de Pacientes
- Formulario completo con campos para información personal, contacto y médica
- Validación en tiempo real
- Campos obligatorios marcados con *
- Opcional: historial médico, alergias y medicamentos

### Lista de Pacientes
- Vista tabular con información resumida
- Búsqueda en tiempo real por nombre, apellido, documento o email
- Acciones rápidas: ver detalles, editar y eliminar
- Cálculo automático de edad
- Formateo de fechas

### Almacenamiento
- Datos persistidos en localStorage del navegador
- Sin necesidad de backend para demostración
- Fácil migración a API REST

## Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -am 'Añadir nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request

## Licencia

MIT License - ver archivo LICENSE para detalles
