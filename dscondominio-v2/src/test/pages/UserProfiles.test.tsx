import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { MemoryRouter } from "react-router"
import { describe, it, expect, vi, beforeEach } from "vitest"
import UserProfiles from "../../pages/UserProfiles"
import api from "../../services/api"

// Mock toast - use vi.hoisted to avoid hoisting issues
const { toastSuccess, toastError } = vi.hoisted(() => ({
 toastSuccess: vi.fn(),
 toastError: vi.fn(),
}))

// Mock react-hot-toast
vi.mock("react-hot-toast", () => ({
 default: {
 success: toastSuccess,
 error: toastError,
 },
}))

// Mock PageMeta and PageBreadcrumb
vi.mock("../../components/common/PageMeta", () => ({
 default: () => null,
}))
vi.mock("../../components/common/PageBreadCrumb", () => ({
  default: ({ pageTitle }: { pageTitle: string }) => <h1>{pageTitle}</h1>,
}))

// Mock useTheme
const mockSetTheme = vi.fn()
vi.mock("../../context/ThemeContext", () => ({
  useTheme: () => ({
    theme: "light",
    setTheme: mockSetTheme,
    toggleTheme: vi.fn(),
  }),
}))

// Mock api
vi.mock("../../services/api", () => ({
 default: {
 get: vi.fn(),
 put: vi.fn(),
 post: vi.fn(),
 },
}))

// Mock Zustand store with proper typing
const mockUser = {
 id: 1,
 nome: "João Silva",
 email: "joao@test.com",
 perfil: "morador",
 bloco: "A",
 unidade: "101",
}

const mockSetUser = vi.fn()

vi.mock("../../stores/authStore", () => ({
 useAuthStore: vi.fn((selector) => {
 const store = {
 user: mockUser,
 setUser: mockSetUser,
 }
 return selector ? selector(store) : store
 }),
}))

describe("UserProfiles - Bloco e Unidade", () => {
 beforeEach(() => {
 vi.clearAllMocks()
 // Mock the API response for the useEffect fetch
 vi.mocked(api.get).mockResolvedValue({
 data: {
 email_reservas: "1",
 email_documentos: "1",
 email_boletos: "0",
 bloco: "A",
 unidade: "101",
 },
 })
 })

 it("renders bloco and unidade input fields", async () => {
 render(
 <MemoryRouter>
 <UserProfiles />
 </MemoryRouter>
 )

 expect(screen.getByPlaceholderText("Ex: A, B, Torre 1")).toBeInTheDocument()
 expect(screen.getByPlaceholderText("Ex: 101, 202, 303")).toBeInTheDocument()
 })

 it("displays helper text for bloco field", () => {
 render(
 <MemoryRouter>
 <UserProfiles />
 </MemoryRouter>
 )

 expect(screen.getByText("Se não houver bloco, deixar vazio")).toBeInTheDocument()
 })

 it("pre-fills bloco and unidade from user store", async () => {
 render(
 <MemoryRouter>
 <UserProfiles />
 </MemoryRouter>
 )

 // Wait for useEffect to complete
 await waitFor(() => {
 expect(api.get).toHaveBeenCalledWith(`/v1/usuario/1`)
 })

 // After API call, values should be filled
 const blocoInput = screen.getByPlaceholderText("Ex: A, B, Torre 1") as HTMLInputElement
 const unidadeInput = screen.getByPlaceholderText("Ex: 101, 202, 303") as HTMLInputElement
 expect(blocoInput.value).toBe("A")
 expect(unidadeInput.value).toBe("101")
 })

 it("updates bloco and unidade state on input change", async () => {
 render(
 <MemoryRouter>
 <UserProfiles />
 </MemoryRouter>
 )

 const blocoInput = screen.getByPlaceholderText("Ex: A, B, Torre 1")
 const unidadeInput = screen.getByPlaceholderText("Ex: 101, 202, 303")
 
 fireEvent.change(blocoInput, { target: { value: "B" } })
 fireEvent.change(unidadeInput, { target: { value: "202" } })
 
 expect(blocoInput).toHaveValue("B")
 expect(unidadeInput).toHaveValue("202")
 })

 it("saves bloco and unidade along with nome", async () => {
 vi.mocked(api.put).mockResolvedValue({ data: {} })

 render(
 <MemoryRouter>
 <UserProfiles />
 </MemoryRouter>
 )

 // Wait for useEffect to fill the inputs
 await waitFor(() => {
 expect(api.get).toHaveBeenCalledWith(`/v1/usuario/1`)
 })

 const saveButton = screen.getByText("Salvar")
 fireEvent.click(saveButton)

 await waitFor(() => {
 expect(api.put).toHaveBeenCalledWith(
 `/v1/usuarios/1`,
 { nome: "João Silva", bloco: "A", unidade: "101" }
 )
 expect(toastSuccess).toHaveBeenCalledWith("Perfil atualizado com sucesso!")
 expect(mockSetUser).toHaveBeenCalledWith({
 ...mockUser,
 nome: "João Silva",
 bloco: "A",
 unidade: "101",
 })
 })
 })

 it("handles save error gracefully", async () => {
 vi.mocked(api.put).mockRejectedValue({
 response: { data: { msg: "Erro ao salvar" } },
 })

 render(
 <MemoryRouter>
 <UserProfiles />
 </MemoryRouter>
 )

 await waitFor(() => {
 expect(api.get).toHaveBeenCalledWith(`/v1/usuario/1`)
 })

 const saveButton = screen.getByText("Salvar")
 fireEvent.click(saveButton)

 await waitFor(() => {
 expect(toastError).toHaveBeenCalledWith("Erro ao salvar")
 })
 })

 it("fetches bloco/unidade from API on mount", async () => {
 const apiData = {
 email_reservas: "0",
 email_documentos: "0",
 email_boletos: "0",
 bloco: "Torre B",
 unidade: "303",
 }
 vi.mocked(api.get).mockResolvedValue({ data: apiData })

 render(
 <MemoryRouter>
 <UserProfiles />
 </MemoryRouter>
 )

 await waitFor(() => {
 expect(api.get).toHaveBeenCalledWith(`/v1/usuario/1`)
 })
 })

  it("has placeholder text for bloco and unidade inputs", () => {
  render(
  <MemoryRouter>
  <UserProfiles />
  </MemoryRouter>
  )

  const blocoInput = screen.getByPlaceholderText("Ex: A, B, Torre 1")
  const unidadeInput = screen.getByPlaceholderText("Ex: 101, 202, 303")
  
  expect(blocoInput).toHaveAttribute("placeholder", "Ex: A, B, Torre 1")
  expect(unidadeInput).toHaveAttribute("placeholder", "Ex: 101, 202, 303")
  })
})

describe("UserProfiles - Tema (Aparência)", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(api.get).mockResolvedValue({
      data: {
        email_reservas: "1",
        email_documentos: "1",
        email_boletos: "0",
        bloco: "A",
        unidade: "101",
        tema: "light",
      },
    })
  })

  it("renders the Aparência / Tema section with heading", () => {
    render(
      <MemoryRouter>
        <UserProfiles />
      </MemoryRouter>
    )

    expect(screen.getByText("Aparência")).toBeInTheDocument()
  })

  it("renders Claro and Escuro buttons", () => {
    render(
      <MemoryRouter>
        <UserProfiles />
      </MemoryRouter>
    )

    expect(screen.getByText("Claro")).toBeInTheDocument()
    expect(screen.getByText("Escuro")).toBeInTheDocument()
  })

  it("highlights the Claro button when theme is light", () => {
    render(
      <MemoryRouter>
        <UserProfiles />
      </MemoryRouter>
    )

    const claroButton = screen.getByText("Claro").closest("button")
    expect(claroButton?.className).toContain("border-blue-500")
  })

  it("calls setTheme when Escuro button is clicked", () => {
    render(
      <MemoryRouter>
        <UserProfiles />
      </MemoryRouter>
    )

    const escuroButton = screen.getByText("Escuro").closest("button")
    fireEvent.click(escuroButton!)

    expect(mockSetTheme).toHaveBeenCalledWith("dark")
  })

  it("calls setTheme when Claro button is clicked with dark theme", () => {
    vi.mocked(api.get).mockResolvedValue({
      data: {
        email_reservas: "1",
        email_documentos: "1",
        email_boletos: "0",
        bloco: "A",
        unidade: "101",
        tema: "dark",
      },
    })

    render(
      <MemoryRouter>
        <UserProfiles />
      </MemoryRouter>
    )

    const claroButton = screen.getByText("Claro").closest("button")
    fireEvent.click(claroButton!)

    expect(mockSetTheme).toHaveBeenCalledWith("light")
  })
})
