<?php

namespace App\Http\Controllers;

use App\Models\Condominio;
use App\Models\Usuario;
use App\Models\SindicoCondominios;
use Illuminate\Http\Request;

class CondominiosController extends Controller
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
    public function index()
    {
        $empresa = Usuario::getUsuarioEmpresaByToken($this->authorizationKey);

        $entity = Condominio::whereIn('id', $this->condominiosUsuario)
                    ->where('empresa_id', $empresa)
                    ->select('id', 'nome', 'codigo_erp', 'cidade')
                    ->orderBy('nome');

        return response()->json([
            'error' => false,
            'result' => $entity->get()
        ]);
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
            if($c->jaCadastrado($request->get('codigo_erp')))
                return response()->json(['error' => true, 'msg' => 'Condomínio já cadastrado'], 500);


            $user = Usuario::where('api_token', $this->authorizationKey)->first();

            if(!$user)
                throw new \Exception('Token de autenticação inválido.');

            // gravando o condomínio
            $c->nome = mb_strtoupper($request->get('nome'));
            $c->cnpj = $request->get('cnpj');
            $c->codigo_erp = $request->get('codigo_erp');
            $c->cep = $request->get('cep');
            $c->endereco = mb_strtoupper($request->get('endereco'));
            $c->numero = mb_strtoupper($request->get('numero'));
            $c->bairro = mb_strtoupper($request->get('bairro'));
            $c->cidade = mb_strtoupper($request->get('cidade'));
            $c->uf = mb_strtoupper($request->get('estado'));
            $c->empresa_id = Usuario::getUsuarioEmpresaByToken($this->authorizationKey);
            $c->config = [];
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
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function sindicosAdms($id, Request $request)
    {
        try {
            $dados = SindicoCondominios::getSindicoCondominios($id);

            // se o usuário logado for um admin, incluir na lista
            if($this->usuario->perfil === 'A') {
                $dados[] = [
                    'id'    => $this->usuario->id,
                    'nome'    => $this->usuario->nome,
                ];
            }

            return response()->json($dados);
        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 500);
        }
    }

    /**
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function sindicosAdmsCadastrados($id)
    {
        try {
            return response()->json(SindicoCondominios::sindicosAdmsCadastrados($id));
        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 500);
        }
    }

    /**
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function salvarSindicosAdms(Request $request)
    {
        try {
            $dados = $request->all();

            SindicoCondominios::where('condominio_id', $dados['id'])->delete();

            foreach($dados['sindicos'] as $sindico) {
                $sc = new SindicoCondominios();
                $sc->condominio_id = $dados['id'];
                $sc->usuario_id = $sindico;
                $sc->save();
            }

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
    public function update($id, Request $request)
    {
        try {
            $dados = $request->all();
            $entity = (new \App\Models\Condominio)->findOrFail($id);

            $entity->uf = $dados['estado'];

            $entity->fill($dados);
            $entity->save();

            return response()->json($entity);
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
            SindicoCondominios::excluir($id);

            Condominio::destroy($id);

            return response()->json();
        } catch (\Exception $e) {
            return response()->json($e->getMessage(), 500);
        }
    }
}