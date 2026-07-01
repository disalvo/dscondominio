<?php

namespace App\Http\Controllers;

use App\Models\Enquete;
use App\Models\EnqueteOpcao;
use App\Models\EnqueteResposta;
use App\Models\Usuario;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\View;

class EnquetesController extends Controller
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
                return response()->json(Enquete::getEnquetesMorador($this->usuario));
            }

            if(!$request->get('condominio')) {
                throw new \Exception('Falta parâmetro [condominio]');
            }

            $enquetes = Enquete::where('condominio_id', $request->get('condominio'))
                ->get();

            return response()->json($enquetes);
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
            $enquete = Enquete::with('opcoes')->where('id', $id)->first();

            return response()->json($enquete);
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
            DB::transaction(function() use ($request) {
                $enq = new Enquete();

                $enq->titulo = $request->get('titulo');
                $enq->condominio_id = $request->get('condominio_id');
                $enq->situacao = 'ativo';
                $enq->save();

                foreach ($request->get('opcoes') as $opcao) {
                    $op = new EnqueteOpcao();
                    $op->opcao = $opcao['opcao'];
                    $op->enquete_id = $enq->id;
                    $op->save();
                }

                Enquete::enviarEmailNovaEnquete($enq);
            });

            return response()->json(['error' => false]);
        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 500);
        }
    }

    public function update($id, Request $request)
    {
        $this->validateFields($request);

        try {
            $enq = Enquete::find($id);

            if(!$enq) {
                throw new \Exception('Enquete inválida ou não encontrada.');
            }
            /**
             * Se a enquete já tiver votos registrados, não iremos mais alterá-la
             */
            if(Enquete::jaVotada($id)) {
                throw new \Exception('Esta enquete já possui voto registrado e não é possível alterá-la.');
            }

            DB::transaction(function() use ($id, $enq, $request) {

                $enq->titulo = $request->get('titulo');
                $enq->save();

                // limpar as opções atuais, caso já exista
                EnqueteOpcao::where('enquete_id', $enq->id)->delete();

                foreach ($request->get('opcoes') as $opcao) {
                    $op = new EnqueteOpcao();
                    $op->opcao = $opcao['opcao'];
                    $op->enquete_id = $enq->id;
                    $op->save();
                }
            });

            return response()->json(['error' => false]);
        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 500);
        }
    }

    public function ativar($id, Request $request)
    {
        $this->validate($request, [
            'situacao' => 'required'
        ]);

        try {
            $enq = Enquete::find($id);

            if(!$enq) {
                throw new \Exception('Enquete inválida ou não encontrada.');
            }

            DB::transaction(function() use ($enq, $request) {
                $enq->situacao = $request->get('situacao');
                $enq->save();
            });

            return response()->json(['error' => false]);
        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 500);
        }
    }

    public function delete($id)
    {
        try {
            Enquete::destroy($id);

            return response()->json(['error' => false]);
        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 500);
        }
    }

    protected function validateFields(Request $request)
    {
        $this->validate($request, [
            'titulo' => 'required',
            'condominio_id' => 'required',
            'opcoes.*.opcao' => 'required',
        ]);
    }

    public function votar(Request $r)
    {
        $this->validate($r, [
            'enquete_id' => 'required',
            'opcao_id' => 'required',
        ]);

        try {
            $enquete = Enquete::find($r->get('enquete_id'));
            // Verifica se a enquete existe e está ativa
            if(!$enquete || $enquete->situacao !== 'ativo') {
                throw new \Exception('Enquete inválida ou não encontrada.');
            }

            // Verifica se a enquete é do mesmo condomínio do morador
            if((int) $this->usuario->condominio_id !== (int) $enquete->condominio_id) {
                throw new \Exception('Enquete inválida para este morador.');
            }

            $enquetesJaVotadas = Enquete::getEnquetesJaVotadas($this->usuario->condominio_id, [$this->usuario->id])->toArray();
            // Verifica se a enquete já foi votada
            if(in_array($enquete->id, $enquetesJaVotadas)) {
                throw new \Exception('Já existe voto registrado nesta enquete.');
            }

            // Verifica se a opção pertence a enquete
            $enqueteOpcao = EnqueteOpcao::find($r->get('opcao_id'));

            if(!$enqueteOpcao) {
                throw new \Exception('Opção inválida ou não encontrada.');
            }

            if((int) $enqueteOpcao->enquete_id !== (int) $enquete->id) {
                throw new \Exception('Opção não pertence a enquete.');
            }

            $browser = new \Browser();
            $agent = !is_null($r->get('device'))
                ? "{$r->get('device')} "
                : null;

            $agent .= "{$browser->getPlatform()} {$browser->getBrowser()} {$browser->getVersion()}";

            $er = new EnqueteResposta();
            $er->enquete_opcao_id = $enqueteOpcao->id;
            $er->morador_id = $this->usuario->id;
            $er->ip = $r->ip();
            $er->agent = $agent;
            $er->save();

            return response()->json(['msg' => 'Voto registrado com sucesso.']);
        } catch (\Exception $e) {
            return response()->json(['msg' => $e->getMessage()], 500);
        }
    }

    public function resultados($id)
    {
        try {
            return response()->json(Enquete::getResultado($id));
        } catch (\Exception $e) {
            return response()->json($e->getMessage(), 500);
        }
    }

    public function relatorio($id)
    {
        try {
            if(is_null($id))
                throw new \Exception('Falta parâmetro [id].');

            $enquete = Enquete::find($id);
            $qtdeUnidades = Usuario::getTotalUnidadesByCondominio($enquete->condominio_id);
            $resumo = Enquete::getResultado($id);

            $totalVotosRegistrados = 0;
            $resumo->map(function($r) use (&$totalVotosRegistrados) {
                $totalVotosRegistrados += (int) $r->votos;
            });

            $params = [
                'enquete' => $enquete,
                'condominio' => $enquete->condominio->nome,
                'qtdeUnidades' => $qtdeUnidades,
                'resumo' => $resumo,
                'totalVotos' => $totalVotosRegistrados,
                'relatorio' =>  Enquete::getRelatorio($id)
            ];

            /**
             * Usado para debugar e exibir no Postman ou browser o html gerado
             * $html = View::make('enquetes.relatorio', $params);
             * return $html->render();
             */

            $pdf = \PDF::loadView('enquetes.relatorio', $params);
            return $pdf->output();

        } catch (\Exception $e) {
            return response()->json([
                'error' => true,
                'msg' => $e->getMessage()
            ], 500);
        }
    }
}