<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Recurso;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class RecursosController extends Controller{

    public function __construct()
    {
        $this->middleware('auth:api');

        parent::__construct();
    }

    public function index(Request $request)
    {
        try {
            $condominioId = $request->get('condominio') ?? optional($this->condominio)->id;

            if (!$condominioId) {
                return response()->json(['error' => false, 'result' => []]);
            }

            $recursos = Recurso::getRecursos($condominioId);

            return response()->json($recursos);
        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 500);
        }
    }

    public function get($id)
    {
        try {
            $entity = Recurso::find($id);
            $entity = $entity->toArray();

            $config = $entity['config'];

            if(array_key_exists('horario_funcionamento', $config)) {
                $entity['horario_funcionamento'] = $config['horario_funcionamento'];
            }

            $retorno = ['error' => false, 'entity' => $entity];
        }
        catch(ModelNotFoundException $e) {
            $retorno = ['error' => true];
        }

        return response()->json($retorno);
    }

    public function create(Request $request)
    {
        try {
            $data = $request->all();

            $config = [];

            if($data['agendamento'] === 'horario') {

                $horario = $data['horario_funcionamento'];

                if(!array_key_exists('inicio', $horario) || is_null($horario['inicio'])) {
                    throw new \Exception('Obrigatório informar a hora de início para agendamento horário.');
                }

                if(!array_key_exists('fim', $horario) || is_null($horario['fim'])) {
                    throw new \Exception('Obrigatório informar a hora de fim para agendamento horário.');
                }

                $inicio = (int) str_replace(':00', '', $horario['inicio']);
                $fim = (int) str_replace(':00', '', $horario['fim']);

                if($inicio >= $fim || $fim <= $inicio) {
                    throw new \Exception('Verifique os horários enviados, o início deve ser menor que o fim e o fim maior que o início.');
                }

                $config['horario_funcionamento'] = $data['horario_funcionamento'];
            }

            if (array_key_exists('horario_funcionamento', $data)) {
                unset($data['horario_funcionamento']);
            }

            $data['config'] = $config;

            $entity = new Recurso();
            $entity = Recurso::setFields($entity, $data);
            $entity->save();

            return response()->json();
        } catch (\Exception $e) {
            return response()->json(['msg' => $e->getMessage()], 500);
        }

        return response()->json(['error' => false]);
    }

    public function update($id, Request $request)
    {
        try {
            $entity = Recurso::findOrFail($id);

            $data = $request->all();
            $config = array_key_exists('config', $data) ? $data['config'] : [];

            if($data['agendamento'] === 'horario' && array_key_exists('horario_funcionamento', $data)) {

                $horario = $data['horario_funcionamento'];

                if(!array_key_exists('inicio', $horario) || is_null($horario['inicio'])) {
                    throw new \Exception('Obrigatório informar a hora de início para agendamento horário.');
                }

                if(!array_key_exists('fim', $horario) || is_null($horario['fim'])) {
                    throw new \Exception('Obrigatório informar a hora de fim para agendamento horário.');
                }

                $inicio = (int) str_replace(':00', '', $horario['inicio']);
                $fim = (int) str_replace(':00', '', $horario['fim']);

                if($inicio >= $fim || $fim <= $inicio) {
                    throw new \Exception('Verifique os horários enviados, o início deve ser menor que o fim e o fim maior que o início.');
                }

                $config['horario_funcionamento'] = $data['horario_funcionamento'];
                unset($data['horario_funcionamento']);
            }

            $data['config'] = $config;

            $entity = Recurso::setFields($entity, $data);
            $entity->save();

            $retorno = ['error' => false, 'entity' => $entity];
        }
        catch(ModelNotFoundException $e) {
            $retorno = ['error' => true];
        }

        return response()->json($retorno);
    }

    /**
     * @param $id
     * @return \Illuminate\Http\JsonResponse
     * @throws \Exception
     */
    public function delete($id)
    {
        $entity = Recurso::find($id);
        $entity->status = 0;
        $entity->save();
        return response()->json(['error' => false]);
    }
}
