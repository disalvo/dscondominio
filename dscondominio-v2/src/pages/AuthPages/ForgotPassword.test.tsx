import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, it, expect, vi, beforeEach } from "vitest";
import ForgotPassword from "./ForgotPassword";
import { ThemeProvider } from "../../context/ThemeContext";

function renderWithProviders(ui: React.ReactElement) {
  return render(
    <MemoryRouter>
      <ThemeProvider>{ui}</ThemeProvider>
    </MemoryRouter>
  );
}

const mockPost = vi.hoisted(() => vi.fn());

vi.mock("../../services/api", () => ({
  default: {
    post: (...args: unknown[]) => mockPost(...args),
  },
}));

const toastSuccess = vi.hoisted(() => vi.fn());
const toastError = vi.hoisted(() => vi.fn());

vi.mock("react-hot-toast", () => ({
  default: Object.assign(vi.fn(), { success: toastSuccess, error: toastError }),
  Toaster: () => null,
}));

vi.mock("../../components/common/PageMeta", () => ({
  default: () => null,
}));

describe("ForgotPassword", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the forgot password form", () => {
    renderWithProviders(<ForgotPassword />);

    expect(screen.getByLabelText("Email *")).toBeInTheDocument();
    expect(screen.getByText("Enviar link de redefinição")).toBeInTheDocument();
    expect(screen.getByText("Lembra da senha?")).toBeInTheDocument();
    expect(screen.getByText("Fazer login")).toBeInTheDocument();
  });

  it("shows error when email is empty", async () => {
    const user = userEvent.setup();
    renderWithProviders(<ForgotPassword />);

    await user.click(screen.getByText("Enviar link de redefinição"));

    await waitFor(() => {
      expect(screen.getByText("O email é obrigatório.")).toBeInTheDocument();
    });
  });

  it("calls API and shows success when email is valid", async () => {
    const user = userEvent.setup();
    mockPost.mockResolvedValue({ data: { msg: "ok" } });

    renderWithProviders(<ForgotPassword />);

    await user.type(screen.getByLabelText("Email *"), "test@example.com");
    await user.click(screen.getByText("Enviar link de redefinição"));

    await waitFor(() => {
      expect(mockPost).toHaveBeenCalledWith("/api/v1/password/forgot", {
        email: "test@example.com",
      });
    });

    await waitFor(() => {
      expect(toastSuccess).toHaveBeenCalledWith(
        "Se o e-mail existir na base, você receberá um link para criar uma nova senha."
      );
    });

    await waitFor(() => {
      expect(screen.getByText("Email enviado!")).toBeInTheDocument();
    });
  });

  it("shows error when API fails", async () => {
    const user = userEvent.setup();
    mockPost.mockRejectedValue({
      response: { data: { msg: "Erro ao enviar email" } },
    });

    renderWithProviders(<ForgotPassword />);

    await user.type(screen.getByLabelText("Email *"), "test@example.com");
    await user.click(screen.getByText("Enviar link de redefinição"));

    await waitFor(() => {
      expect(toastError).toHaveBeenCalledWith("Erro ao enviar email");
    });

    await waitFor(() => {
      expect(screen.getByText("Erro ao enviar email")).toBeInTheDocument();
    });
  });

  it("navigates to signin when clicking login link", async () => {
    const user = userEvent.setup();
    renderWithProviders(<ForgotPassword />);

    await user.click(screen.getByText("Fazer login"));

    // The link should navigate to /signin
    expect(screen.getByRole("link", { name: /fazer login/i })).toHaveAttribute(
      "href",
      "/signin"
    );
  });
});