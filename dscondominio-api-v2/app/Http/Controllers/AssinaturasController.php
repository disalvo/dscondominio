<?php

namespace App\Http\Controllers;

use App\Models\CondominioAssinatura;
use App\Models\Condominio;
use App\Models\Plano;
use App\Services\AsaasService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class AssinaturasController extends Controller
{
    protected AsaasService $asaasService;

    public function __construct()
    {
        parent::__construct();
        $this->middleware('auth:api', ['except' => ['status']]);
    }

    protected function getAsaasService(): AsaasService
    {
        if (!isset($this->asaasService)) {
            $this->asaasService = new AsaasService();
        }
        return $this->asaasService;
    }

    public function contratar(Request $request)
    {
        $request->validate([
            'plano_id' => 'required|integer|exists:planos,id',
        ]);

        $planoId = (int) $request->input('plano_id');
        $plano = Plano::findOrFail($planoId);

        if (!$plano->ativo) {
            return response()->json(['error' => true, 'msg' => 'Plano não disponível.'], 422);
        }

        $condominio = $this->condominio;
        if (!$condominio || !($condominio instanceof Condominio)) {
            return response()->json(['error' => true, 'msg' => 'Condomínio não encontrado.'], 404);
        }

        $existingAssinatura = CondominioAssinatura::where('condominio_id', $condominio->id)
            ->whereIn('status', ['ativo', 'inadimplente', 'trial'])
            ->first();

        if ($existingAssinatura && $existingAssinatura->plano_id === $planoId) {
            return response()->json(['error' => true, 'msg' => 'Você já está neste plano.'], 422);
        }

        if ($existingAssinatura && $existingAssinatura->asaas_subscription_id) {
            $this->getAsaasService()->cancelarAssinatura($existingAssinatura->asaas_subscription_id);
        }

        $result = $this->getAsaasService()->criarAssinatura($condominio->id, $planoId);

        return response()->json([
            'error' => false,
            'result' => [
                'assinatura' => $result['assinatura'],
                'plano' => $result['plano'],
                'pix' => $result['pix'] ?? null,
            ],
        ]);
    }

    public function cancelar(Request $request)
    {
        $condominio = $this->condominio;
        if (!$condominio || !($condominio instanceof Condominio)) {
            return response()->json(['error' => true, 'msg' => 'Condomínio não encontrado.'], 404);
        }

        $assinatura = CondominioAssinatura::where('condominio_id', $condominio->id)
            ->whereIn('status', ['ativo', 'inadimplente', 'trial'])
            ->first();

        if (!$assinatura) {
            return response()->json(['error' => true, 'msg' => 'Nenhuma assinatura ativa encontrada.'], 404);
        }

        $this->getAsaasService()->cancelarAssinatura($assinatura->asaas_subscription_id);

        return response()->json([
            'error' => false,
            'msg' => 'Assinatura cancelada com sucesso.',
        ]);
    }

    public function status($id)
    {
        $condominio = Condominio::find($id);
        if (!$condominio) {
            return response()->json(['error' => true, 'msg' => 'Condomínio não encontrado.'], 404);
        }

        $limits = Cache::remember("condominio:{$id}:limits", 300, function () use ($condominio, $id) {
            $assinatura = CondominioAssinatura::where('condominio_id', $id)
                ->whereIn('status', ['ativo', 'inadimplente', 'trial'])
                ->first();

            if (!$assinatura) {
                $plano = Plano::where('slug', 'gratuito')->first();
                return [
                    'plano' => $plano,
                    'limites' => [
                        'unidades' => $plano->limite_unidades ?? null,
                        'documentos' => $plano->limite_armazenamento_mb ?? null,
                        'reservas' => $plano->limite_reservas_mes ?? null,
                    ],
                    'proximo_vencimento' => null,
                    'status' => 'cancelado',
                ];
            }

            return [
                'plano' => $assinatura->plano,
                'limites' => [
                    'unidades' => $assinatura->plano->limite_unidades ?? null,
                    'documentos' => $assinatura->plano->limite_armazenamento_mb ?? null,
                    'reservas' => $assinatura->plano->limite_reservas_mes ?? null,
                ],
                'proximo_vencimento' => $assinatura->proximo_vencimento,
                'status' => $assinatura->status,
            ];
        });

        return response()->json(['error' => false, 'result' => $limits]);
    }
}
