import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import ResetPasswordPage from './ResetPasswordPage'

const mockPost = vi.hoisted(() => vi.fn())
vi.mock('../../services/api', () => ({
  default: { post: mockPost },
}))

const mockToastSuccess = vi.hoisted(() => vi.fn())
vi.mock('react-hot-toast', () => ({
  default: { success: mockToastSuccess, error: vi.fn() },
}))

function renderPage(token = 'abc123') {
  return render(
    <MemoryRouter initialEntries={[`/reset-password?token=${token}`]}>
      <ResetPasswordPage />
    </MemoryRouter>,
  )
}

describe('ResetPasswordPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders the form with password fields', () => {
    renderPage()
    expect(screen.getByLabelText('Nova senha')).toBeInTheDocument()
    expect(screen.getByLabelText('Confirmar nova senha')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Redefinir senha/i })).toBeInTheDocument()
  })

  it('shows invalid link when token is missing', () => {
    renderPage('')
    expect(screen.getByText('Link inválido')).toBeInTheDocument()
    expect(screen.queryByLabelText('Nova senha')).not.toBeInTheDocument()
  })

  it('disables submit button initially and enables only when all criteria met and passwords match', async () => {
    const user = userEvent.setup()
    renderPage()

    const senhaInput = screen.getByLabelText('Nova senha')
    const confirmInput = screen.getByLabelText('Confirmar nova senha')
    const button = screen.getByRole('button', { name: /Redefinir senha/i })

    expect(button).toBeDisabled()

    await user.type(senhaInput, 'Abcdef1!')
    await user.type(confirmInput, 'Different1!')

    expect(button).toBeDisabled()

    await user.clear(confirmInput)
    await user.type(confirmInput, 'Abcdef1!')

    await waitFor(() => {
      expect(button).not.toBeDisabled()
    })
  })

  it('shows confirmation error when passwords do not match', async () => {
    const user = userEvent.setup()
    renderPage()

    const senhaInput = screen.getByLabelText('Nova senha')
    const confirmInput = screen.getByLabelText('Confirmar nova senha')

    await user.type(senhaInput, 'Abcdef1!')
    await user.type(confirmInput, 'Different1!')

    expect(screen.getByTestId('confirm-error')).toHaveTextContent('As senhas não coincidem')
  })

  it('shows password strength levels (fraca -> boa -> otima)', async () => {
    const user = userEvent.setup()
    renderPage()

    const senhaInput = screen.getByLabelText('Nova senha')

    await user.type(senhaInput, 'abc')
    expect(screen.getByTestId('strength-label')).toHaveTextContent('Fraca')

    await user.clear(senhaInput)
    await user.type(senhaInput, 'Abcdef1')
    expect(screen.getByTestId('strength-label')).toHaveTextContent('Boa')

    await user.clear(senhaInput)
    await user.type(senhaInput, 'Abcdef1!')
    expect(screen.getByTestId('strength-label')).toHaveTextContent('Ótima')
  })

  it('calls API on submit and shows success toast', async () => {
    mockPost.mockResolvedValueOnce({ data: { msg: 'ok' } })
    const user = userEvent.setup()
    renderPage()

    const senhaInput = screen.getByLabelText('Nova senha')
    const confirmInput = screen.getByLabelText('Confirmar nova senha')
    const button = screen.getByRole('button', { name: /Redefinir senha/i })

    await user.type(senhaInput, 'Abcdef1!')
    await user.type(confirmInput, 'Abcdef1!')

    await waitFor(() => {
      expect(button).not.toBeDisabled()
    })

    await user.click(button)

    await waitFor(() => {
      expect(mockPost).toHaveBeenCalledWith('/password/reset', {
        token: 'abc123',
        senha: 'Abcdef1!',
      })
    })

    await waitFor(() => {
      expect(mockToastSuccess).toHaveBeenCalledWith('Senha redefinida com sucesso!')
    })
  })

  it('disables button when passwords diverge after being valid', async () => {
    const user = userEvent.setup()
    renderPage()

    const senhaInput = screen.getByLabelText('Nova senha')
    const confirmInput = screen.getByLabelText('Confirmar nova senha')
    const button = screen.getByRole('button', { name: /Redefinir senha/i })

    await user.type(senhaInput, 'Abcdef1!')
    await user.type(confirmInput, 'Abcdef1!')

    await waitFor(() => {
      expect(button).not.toBeDisabled()
    })

    await user.clear(confirmInput)
    await user.type(confirmInput, 'Different1!')

    expect(button).toBeDisabled()
  })

  it('shows submit error on API failure', async () => {
    mockPost.mockRejectedValueOnce({
      response: { data: { msg: 'Token inválido ou expirado.' } },
    })
    const user = userEvent.setup()
    renderPage()

    const senhaInput = screen.getByLabelText('Nova senha')
    const confirmInput = screen.getByLabelText('Confirmar nova senha')
    const button = screen.getByRole('button', { name: /Redefinir senha/i })

    await user.type(senhaInput, 'Abcdef1!')
    await user.type(confirmInput, 'Abcdef1!')

    await waitFor(() => {
      expect(button).not.toBeDisabled()
    })

    await user.click(button)

    await waitFor(() => {
      expect(screen.getByTestId('submit-error')).toHaveTextContent('Token inválido ou expirado.')
    })
  })
})
