export class ApiError extends Error {
  readonly status: number
  readonly data: unknown

  constructor(status: number, data: unknown, cause?: unknown) {
    super(
      `La richiesta API è fallita con stato HTTP ${status}.`,
      cause === undefined ? undefined : { cause },
    )
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

export class ApiNetworkError extends Error {
  constructor(cause: unknown) {
    super('Impossibile completare la richiesta API.', { cause })
    this.name = 'ApiNetworkError'
  }
}

export class ApiResponseError extends Error {
  constructor(cause: unknown) {
    super('Impossibile leggere o interpretare la risposta API.', { cause })
    this.name = 'ApiResponseError'
  }
}

function parseErrorData(text: string): unknown {
  if (text.length === 0) {
    return undefined
  }

  try {
    return JSON.parse(text) as unknown
  } catch (error) {
    if (error instanceof SyntaxError) {
      return text
    }

    throw error
  }
}

async function readErrorData(response: Response): Promise<unknown> {
  const text = await response.text()
  return parseErrorData(text)
}

export async function apiClient<T>(
  input: RequestInfo | URL,
  options: RequestInit = {},
): Promise<T> {
  let response: Response

  try {
    response = await fetch(input, options)
  } catch (cause) {
    throw new ApiNetworkError(cause)
  }

  if (response.status === 204) {
    return undefined as T
  }

  if (!response.ok) {
    let data: unknown

    try {
      data = await readErrorData(response)
    } catch (cause) {
      throw new ApiError(response.status, undefined, cause)
    }

    throw new ApiError(response.status, data)
  }

  try {
    const data: unknown = await response.json()
    return data as T
  } catch (cause) {
    throw new ApiResponseError(cause)
  }
}
