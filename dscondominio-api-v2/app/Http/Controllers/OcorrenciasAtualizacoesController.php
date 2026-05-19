<?php

namespace App\Http\Controllers;

use App\Models\Condominio;
use App\Models\Ocorrencia;
use App\Models\OcorrenciaAtualizacao;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\View;

class OcorrenciasAtualizacoesController extends Controller {


    public function __construct()
    {
        $this->middleware('auth:api');

        parent::__construct();
    }

    public function index(Request $request)
    {
        $atualizacoes = OcorrenciaAtualizacao::where('ocorrencia_id', $request->get('ocorrenciaId'))
            ->with('usuario')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'error' => false,
            'data' => $atualizacoes
        ]);
    }

    public function create(Request $request)
    {
        try {
            $e = new OcorrenciaAtualizacao();
            $e->descricao = mb_strtoupper($request->get('descricao'));
            $e->ocorrencia_id = $request->get('ocorrenciaId');
            $e->usuario_id = $this->usuario->id;
            $e->save();

            // enviar email informando atualização da ocorrência
            $this->enviarEmailNovaAtualizacao($e->ocorrencia);

            return response()->json($e);
        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 422);
        }
    }

    public function enviarEmailNovaAtualizacao(Ocorrencia $ocorrencia)
    {
        $condominio = $ocorrencia->condominio;
        $usuario = $ocorrencia->usuario;

        $emails = Condominio::getEmailNotificacao($condominio);
        $emails = array_merge($emails, [$usuario->email]);

        $html = View::make('emails.ocorrencia_atualizacao', [
            'codigo' => $ocorrencia->codigo,
        ])->render();

        $data = [
            'emails' => array_unique($emails),
            'assunto' => $condominio->nome.' - Ocorrência '.$ocorrencia->codigo.' recebeu uma atualização',
            'html' => $html,
            'channel' => 'santel-ocorrencias',
        ];

        if (!\App\Http\Mail\Mail::send($data)) {
            throw new \Exception('Falha ao enviar email.');
        }

        return true;
    }
}