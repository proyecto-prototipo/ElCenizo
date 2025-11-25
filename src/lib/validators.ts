import { AnimalInput, ContributionInput, ProjectInput } from '../types/entities'

export interface ValidationError {
  field: string
  message: string
}

export interface ValidationResult<T> {
  data: T | null
  errors: ValidationError[]
  isValid: boolean
}

const EMAIL_REGEX = /\S+@\S+\.\S+/
const REQUIRED_MESSAGE = 'Campo obligatorio'

function sanitizeString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function ensureNumber(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value
  }
  if (typeof value === 'string') {
    const parsed = Number.parseFloat(value)
    return Number.isFinite(parsed) ? parsed : Number.NaN
  }
  return Number.NaN
}

export function validateContribution(input: ContributionInput): ValidationResult<ContributionInput> {
  const errors: ValidationError[] = []
  const inversionista = sanitizeString(input.inversionista)
  const monto = ensureNumber(input.monto)
  const email = sanitizeString(input.email)
  const proyectoId = sanitizeString(input.proyectoId)

  if (!proyectoId) {
    errors.push({ field: 'proyectoId', message: REQUIRED_MESSAGE })
  }

  if (!inversionista) {
    errors.push({ field: 'inversionista', message: REQUIRED_MESSAGE })
  }

  if (!Number.isFinite(monto) || monto <= 0) {
    errors.push({ field: 'monto', message: 'Monto inválido' })
  }

  if (email && !EMAIL_REGEX.test(email)) {
    errors.push({ field: 'email', message: 'Correo inválido' })
  }

  return {
    data: errors.length
      ? null
      : { ...input, inversionista, monto, email: email || undefined, proyectoId },
    errors,
    isValid: errors.length === 0,
  }
}

export function validateAnimal(input: AnimalInput): ValidationResult<AnimalInput> {
  const errors: ValidationError[] = []
  const raza = sanitizeString(input.raza)
  const sexo = sanitizeString(input.sexo)
  const estadoSanitario = sanitizeString(input.estadoSanitario)
  const loteId = sanitizeString(input.loteId)
  const edadMeses = ensureNumber(input.edadMeses)
  const pesoKg = ensureNumber(input.pesoKg)

  if (!loteId) {
    errors.push({ field: 'loteId', message: REQUIRED_MESSAGE })
  }

  if (!raza) {
    errors.push({ field: 'raza', message: REQUIRED_MESSAGE })
  }

  if (!sexo) {
    errors.push({ field: 'sexo', message: REQUIRED_MESSAGE })
  }

  if (!estadoSanitario) {
    errors.push({ field: 'estadoSanitario', message: REQUIRED_MESSAGE })
  }

  if (!Number.isFinite(edadMeses) || edadMeses < 0) {
    errors.push({ field: 'edadMeses', message: 'Edad inválida' })
  }

  if (!Number.isFinite(pesoKg) || pesoKg <= 0) {
    errors.push({ field: 'pesoKg', message: 'Peso inválido' })
  }

  return {
    data: errors.length
      ? null
      : {
          ...input,
          raza,
          sexo,
          estadoSanitario,
          loteId,
          edadMeses,
          pesoKg,
        },
    errors,
    isValid: errors.length === 0,
  }
}

export function validateProject(input: ProjectInput): ValidationResult<ProjectInput> {
  const errors: ValidationError[] = []
  const titulo = sanitizeString(input.titulo)
  const descripcion = sanitizeString(input.descripcion)
  const loteId = sanitizeString(input.loteId)
  const meta = ensureNumber(input.meta)
  const fechaInicio = sanitizeString(input.fechaInicio)
  const fechaFin = sanitizeString(input.fechaFin)

  if (!titulo) {
    errors.push({ field: 'titulo', message: REQUIRED_MESSAGE })
  }

  if (!descripcion) {
    errors.push({ field: 'descripcion', message: REQUIRED_MESSAGE })
  }

  if (!loteId) {
    errors.push({ field: 'loteId', message: REQUIRED_MESSAGE })
  }

  if (!Number.isFinite(meta) || meta <= 0) {
    errors.push({ field: 'meta', message: 'Meta inválida' })
  }

  if (!fechaInicio) {
    errors.push({ field: 'fechaInicio', message: REQUIRED_MESSAGE })
  }

  if (!fechaFin) {
    errors.push({ field: 'fechaFin', message: REQUIRED_MESSAGE })
  }

  if (fechaInicio && fechaFin && new Date(fechaFin) < new Date(fechaInicio)) {
    errors.push({ field: 'fechaFin', message: 'La fecha fin debe ser posterior' })
  }

  return {
    data: errors.length
      ? null
      : {
          ...input,
          titulo,
          descripcion,
          loteId,
          meta,
          fechaInicio,
          fechaFin,
        },
    errors,
    isValid: errors.length === 0,
  }
}
