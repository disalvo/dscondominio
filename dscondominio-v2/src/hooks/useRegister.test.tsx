import { describe, it, expect, vi, beforeEach } from "vitest"
import { renderHook, act } from "@testing-library/react"
import { MemoryRouter } from "react-router"

const mockPost = vi.fn()
const mockGet = vi.fn()

vi.mock("../services/api", () => ({
  default: {
    post: (...args: unknown[]) => mockPost(...args),
    get: (...args: unknown[]) => mockGet(...args),
  },
}))

import useRegister, {
  RegisterMoradorData,
  InviteInfoResponse,
  RegisterMoradorResponse,
} from "./useRegister"

function wrapper({ children }: { children: React.ReactNode }) {
  return <MemoryRouter>{children}</MemoryRouter>
}

describe("useRegister", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
  })

  it("sends token field (not invite_token) in registerMorador payload", async () => {
    const mockResponse: RegisterMoradorResponse = {
      error: false,
      msg: "",
      result: {
        usuario: { id: 1, nome: "Joao", email: "joao@test.com" },
        api_token: "abc123",
      },
    }
    mockPost.mockResolvedValueOnce({ data: mockResponse })

    const { result } = renderHook(() => useRegister(), { wrapper })

    const data: RegisterMoradorData = {
      nome: "Joao",
      email: "joao@test.com",
      senha: "Senha@123",
      numero: "201",
      bloco: "A",
      token: "valid-token-123",
    }

    let response
    await act(async () => {
      response = await result.current.registerMorador(data)
    })

    expect(mockPost).toHaveBeenCalledTimes(1)
    const payload = mockPost.mock.calls[0][1]
    expect(payload).not.toHaveProperty("invite_token")
    expect(payload).toHaveProperty("token", "valid-token-123")
    expect(response).toEqual(mockResponse)
  })

  it("sends getInviteInfo and returns condominio object from response", async () => {
    const mockResponse: InviteInfoResponse = {
      error: false,
      msg: "",
      result: {
        condominio: {
          id: 1,
          nome: "Cond Teste",
          cep: "01234567",
          numero: "123",
          localidade: "São Paulo",
          uf: "SP",
        },
        email_sindico: "sindico@test.com",
        expires_at: "2026-12-31T23:59:59",
      },
    }
    mockGet.mockResolvedValueOnce({ data: mockResponse })

    const { result } = renderHook(() => useRegister(), { wrapper })

    let info
    await act(async () => {
      info = await result.current.getInviteInfo("valid-token-123")
    })

    expect(mockGet).toHaveBeenCalledWith("/v1/auth/invite-info/valid-token-123")
    expect(info).toEqual({
      condominio: {
        id: 1,
        nome: "Cond Teste",
        cep: "01234567",
        numero: "123",
        localidade: "São Paulo",
        uf: "SP",
      },
      email_sindico: "sindico@test.com",
    })
  })
})