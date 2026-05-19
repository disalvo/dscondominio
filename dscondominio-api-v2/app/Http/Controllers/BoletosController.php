<?php

namespace App\Http\Controllers;

use App\Models\Boleto;
use App\Models\Condominio;
use App\Models\Usuario;
use App\Models\SindicoCondominios;
use Illuminate\Http\Request;

class BoletosController extends Controller
{

    /**
     * CondominiosController constructor.
     */
    public function __construct()
    {
        parent::__construct();

        $this->middleware('auth:api');
    }

    /**
     * @return \Illuminate\Http\JsonResponse
     */
    public function index(Request $request)
    {
        try {
            if (!in_array($this->usuario->perfil, ['M', 'S'])) {
                return response()->json([]);
            }

            if (is_null($this->usuario->unidade) || is_null($this->usuario->condominio_id)) {
                return response()->json([]);
            }

            $ano = $request->get('ano') && !is_null($request->get('ano')) ? $request->get('ano') : false;

            return response()->json(Boleto::getBoletosMorador($this->usuario, false, $ano));
        } catch (\Exception $e) {
            return response()->json($e->getMessage(), 500);
        }
    }

    /**
     * @param $id
     * @return \Illuminate\Http\JsonResponse
     */
    public function get($id)
    {
        try {
            $condominio = new Condominio();
            return response()->json($condominio->findOrFail($id));
        } catch (\Exception $e) {
            return response()->json($e->getMessage(), 500);
        }
    }

    /**
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function create(Request $request)
    {
        try {
            $c = new Condominio();

            // verificando se o condomínio já está cadastrado
            if($c->jaCadastrado($request->get('cnpj')))
                return response()->json(['error' => true, 'msg' => 'Condomínio já cadastrado'], 500);


            $user = Usuario::where('api_token', $this->authorizationKey)->first();

            if(!$user)
                throw new \Exception('Token de autenticação inválido.');

            // gravando o condomínio
            $c->nome = mb_strtoupper($request->get('nome'));
            $c->cnpj = $request->get('cnpj');
            $c->cep = $request->get('cep');
            $c->endereco = mb_strtoupper($request->get('endereco'));
            $c->numero = mb_strtoupper($request->get('numero'));
            $c->bairro = mb_strtoupper($request->get('bairro'));
            $c->cidade = mb_strtoupper($request->get('cidade'));
            $c->uf = mb_strtoupper($request->get('estado'));
            $c->status = 1;
            $c->empresa_id = Usuario::getUsuarioEmpresaByToken($this->authorizationKey);
            $c->save();

            // gravando a permissão do usuário no condomínio
            $sc = new SindicoCondominios;
            $sc->condominio_id = $c->id;
            $sc->usuario_id = $user->id;
            $sc->padrao = 0;
            $sc->save();

            return response()->json(['error' => false]);
        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 500);
        }
    }

    /**
     * @param $id
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function update($id, Request $request)
    {
        try {
            $dados = $request->all();
            $entity = (new Boleto)->findOrFail($id);

            if(array_key_exists('status', $dados) && in_array($dados['status'], Boleto::getStatusBoletos())) {
                $entity->status = $dados['status'];
            }

            $entity->save();

            return response()->json();
        } catch (\Exception $e) {
            return response()->json($e->getMessage(), 500);
        }
    }

    /**
     * @param $id
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function delete($id)
    {
        try {
            Boleto::destroy($id);
            return response()->json();
        } catch (\Exception $e) {
            return response()->json($e->getMessage(), 500);
        }
    }

    public function admListagem(Request $request)
    {
        try {
            if (!$request->get('condominio')) {
                throw new \Exception('Falta parâmetro [condominio]');
            }

            if (!$request->get('referencia')) {
                throw new \Exception('Falta parâmetro [referencia]');
            }

            $referencia = \DateTime::createFromFormat('d/m/Y', "01/{$request->get('referencia')}");

            if (!$referencia) {
                throw new \Exception('Parâmetro [referencia] enviado é inválido.');
            }

            return response()->json(Boleto::getBoletosByCondominioERef($request->get('condominio'), $referencia));
        } catch (\Exception $e) {
            return response()->json($e->getMessage(), 500);
        }
    }

    public function porAno(Request $request)
    {
        try {
            return response()->json(
                Boleto::getBoletosPorAno($this->usuario->unidade, $this->usuario->condominio_id)
            );
        } catch (\Exception $e) {
            return response()->json($e->getMessage(), 500);
        }
    }
}
