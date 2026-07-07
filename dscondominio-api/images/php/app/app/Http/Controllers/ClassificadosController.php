<?php

namespace App\Http\Controllers;

use App\Models\Arquivo;
use App\Models\Classificado;
use App\Models\ClassificadoCategoria;
use App\Models\Enquete;
use App\Models\EnqueteOpcao;
use App\Models\EnqueteResposta;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;

class ClassificadosController extends Controller
{

    /**
     * CondominiosController constructor.
     */
    public function __construct()
    {
        parent::__construct();

        $this->middleware('auth');
    }

    /**
     * @return \Illuminate\Http\JsonResponse
     */
    public function index(Request $request)
    {
        try {
            if($this->usuario->perfil === 'M') {
                if(!$request->get('categoria') && !is_int($request->get('categoria'))) {
                    throw new \Exception('Falta parâmetro [categoria]');
                }

                // Filtrar pela categoria e condomínio
                return response()->json(
                    Classificado::getAnuncios(
                        $request->get('categoria'),
                        $this->usuario->condominio_id,
                        null,
                        'ativo'
                    )
                );
            }

            if(!$request->get('condominio')) {
                throw new \Exception('Falta parâmetro [condominio]');
            }

            return response()->json(
                Classificado::getAnuncios(
                    $request->get('categoria'),
                    $request->get('condominio'),
                    null,
                    ($request->get('status') ? $request->get('status') : 'ativo')
                )
            );
        } catch (\Exception $e) {
            return response()->json($e->getMessage(), 500);
        }
    }

    /**
     * @param $id
     * @return \Illuminate\Http\JsonResponse
     */
    public function meusAnuncios()
    {
        try {
            return response()->json(
                Classificado::getAnuncios(
                    null,
                    null,
                    $this->usuario->id,
                    null
                )
            );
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
        $this->validateFields($request);

        try {
            $condominioId = $this->usuario->condominio_id;
            $usuarioId = $this->usuario->id;
            $data = $request->all();
            $arquivo = null;

            DB::transaction(function() use ($data, $condominioId, $usuarioId, $arquivo) {
                if(array_key_exists('logo', $data) && ($data['logo'] instanceof UploadedFile)) {
                    $arquivo = Arquivo::upload($data['logo'], $condominioId, true);
                }

                $c = new Classificado();

                $c->titulo = $data['titulo'];
                $c->descricao = $data['descricao'];
                $c->condominio_id = $condominioId;
                $c->categoria_id = $data['categoria_id'];
                $c->morador_id = $usuarioId;
                $c->status = 'pendente';
                $c->logo_id = ($arquivo instanceof Arquivo) ? $arquivo->id : null;

                $campos = ['preco', 'telefone', 'instagram', 'facebook', 'site', 'email'];

                foreach ($campos as $campo) {
                    if(array_key_exists($campo, $data) && $data[$campo] !== '') {
                        $c->$campo = $data[$campo];
                    }
                }

                if(array_key_exists('telefone_whatsapp', $data) && $data['telefone_whatsapp'] !== '') {
                    $c->telefone_whatsapp = $data['telefone_whatsapp'];
                }
                $c->save();

                Classificado::enviarEmailNovoAnuncio($c);
            });

            return response()->json(['error' => false]);
        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 500);
        }
    }

    public function update($id, Request $request)
    {}

    public function categorias()
    {
        try {
            $classificados = ClassificadoCategoria::select('id', 'nome')->orderBy('nome', 'asc')->get();
            return response()->json($classificados);
        } catch (\Exception $e) {
            return response()->json($e->getMessage(), 500);
        }
    }

    public function ativar($id, Request $request)
    {
        $this->validate($request, [
            'situacao' => 'required'
        ]);

        try {
            $a = Classificado::find($id);

            if(!$a) {
                throw new \Exception('Anúncio inválido ou não encontrado.');
            }

            DB::transaction(function() use ($a, $request) {
                $a->status = $request->get('situacao');
                $a->save();

                Classificado::enviarEmailAtualizacaoAnuncio($a);
            });

            return response()->json(['error' => false]);
        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 500);
        }
    }

    public function delete($id)
    {
        try {
            Classificado::destroy($id);

            return response()->json(['error' => false]);
        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 500);
        }
    }

    protected function validateFields(Request $request)
    {
        $this->validate($request, [
            'titulo' => 'required',
            'descricao' => 'required',
            'categoria_id' => 'required',
            'telefone' => 'required'
        ]);
    }
}
