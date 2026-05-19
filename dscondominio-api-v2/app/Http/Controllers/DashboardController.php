<?php

namespace App\Http\Controllers;

use App\Models\Boleto;
use App\Models\Despesa;
use App\Models\Enquete;
use App\Models\Reserva;
use Illuminate\Http\Request;

class DashboardController extends Controller
{

    /**
     * DespesasController constructor.
     */
    public function __construct()
    {
        parent::__construct();

        $this->middleware('auth:api');
    }

    /**
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function relatorioMensalDespesas(Request $request)
    {
        $data = new \DateTime;

        $despesas = Despesa::getResumoDespesasMensais($data->format('Y'));

        return response()->json($despesas);
    }

    public function relatorioMensalDespesasMorador(Request $request)
    {
        $data = new \DateTime;

        $despesas = Despesa::getResumoDespesasMensais($data->format('Y'), $this->usuario->condominio_id);

        return response()->json($despesas);
    }

    public function reservasMorador ()
    {
        return response()->json(Reserva::getReservasMorador($this->usuario->id, 5));
    }

    public function boletosMorador ()
    {
        return response()->json(Boleto::getBoletosMorador($this->usuario, 5));
    }

    public function enquetesMorador ()
    {
        return response()->json(Enquete::getEnquetesMorador($this->usuario));
    }

    public function zelador ()
    {
        return response()->json([
            'countReservasAguardandoVistoria' => Reserva::countReservasAguardandoVistoria($this->getUsuario()->condominio_id),
        ]);
    }
}