<?php

namespace App\Http\Controllers;

use App\Models\Condominio;
use App\Models\CondominioAssinatura;
use App\Models\Pagamento;
use Illuminate\Http\Request;

class PagamentosController extends Controller
{
    public function __construct()
    {
        parent::__construct();
        $this->middleware('auth:api');
    }

    public function index(Request $request, $id)
    {
        $condominio = Condominio::find($id);
        if (!$condominio) {
            return response()->json(['error' => true, 'msg' => 'Condomínio não encontrado.'], 404);
        }

        if (!in_array($this->usuario->perfil, ['A', 'S'])) {
            return response()->json(['error' => true, 'msg' => 'Acesso negado.'], 403);
        }

        if ($this->usuario->perfil === 'S' && $this->usuario->condominio_id != $id) {
            return response()->json(['error' => true, 'msg' => 'Acesso negado.'], 403);
        }

        $assinatura = CondominioAssinatura::where('condominio_id', $id)->orderByDesc('id')->first();

        if (!$assinatura) {
            return response()->json([
                'error' => false,
                'result' => [
                    'data' => [],
                    'total' => 0,
                    'page' => 1,
                    'per_page' => 15,
                    'total_pago_periodo' => 0,
                    'proximo_vencimento' => null,
                ],
            ]);
        }

        $query = Pagamento::where('condominio_assinatura_id', $assinatura->id);

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        if ($request->filled('data_inicio')) {
            $query->whereDate('vencimento', '>=', $request->input('data_inicio'));
        }

        if ($request->filled('data_fim')) {
            $query->whereDate('vencimento', '<=', $request->input('data_fim'));
        }

        $totalPagoPeriodo = (clone $query)->where('status', 'RECEIVED')->sum('valor');

        $perPage = min((int) $request->input('per_page', 15), 100);
        $page = max((int) $request->input('page', 1), 1);
        $total = $query->count();

        $items = $query->orderByDesc('vencimento')
            ->skip(($page - 1) * $perPage)
            ->take($perPage)
            ->get();

        return response()->json([
            'error' => false,
            'result' => [
                'data' => $items,
                'total' => $total,
                'page' => $page,
                'per_page' => $perPage,
                'total_pago_periodo' => $totalPagoPeriodo,
                'proximo_vencimento' => $assinatura->proximo_vencimento?->format('Y-m-d'),
            ],
        ]);
    }
}
