<?php

namespace App\Http\Controllers;

use App\Models\Condominio;
use App\Models\Despesa;
use App\Models\Categoria;
use App\Models\SindicoCondominios;
use App\Models\Usuario;
use Illuminate\Http\Request;

class DespesasController extends Controller {

    protected $periodo = [
        'dia'       => 'days',
        'semana'    => 'weeks',
        'mes'       => 'months',
        'ano'       =>  'years'
    ];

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
    public function index(Request $request)
    {
        $condominios = ($this->usuario->perfil !== 'M')
            ? $this->condominiosUsuario
            : [$this->usuario->condominio_id];

        return response()->json([
            'error' => false,
            'result' => Despesa::listar($condominios)
        ]);
    }

    /**
     * @param $id
     * @return \Illuminate\Http\JsonResponse
     */
    public function get($id)
    {
        $entity = (new \App\Models\Despesa)->find($id);

        return response()->json(['error' => false, 'despesa' => $entity]);
    }

    public function create(Request $request)
    {
        try {
            $dados                  = $request->all();
            $dados['data']          = \DateTime::createFromFormat('d/m/Y', $dados['data']);
            $dados['total']         = (string) $dados['total'];
            $dados['qtde']          = (int) $dados['qtde'];
            $dados['descricao']     = mb_strtoupper($dados['descricao']);
            $dados['condominio_id'] = (int) $dados['condominio_id'];
            $dados['categoria_id']  = (int) $dados['categoria_id'];
            $dados['usuario_id']    = (int) $this->usuario->id;

            if(array_key_exists('repetir_transacao', $dados) && $dados['repetir_transacao'] !== 'sem_repeticao') {
                if ($dados['repetir_transacao'] === 'mensal')
                    $this->cadastrarDespesaMensal($dados);

                if ($dados['repetir_transacao'] === 'avancado')
                    $this->cadastrarDespesaAvancado($dados);
            } else {
                $this->cadastrarDespesa($dados);
            }

            return response()->json(['error' => false]);
        } catch (\Exception $e) {
            return response()->json(['msg' => $e->getMessage()], 500);
        }
    }

    /**
     * @param $id
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function update($id, Request $request)
    {
        $dados = $request->all();
        $entity = Despesa::find($id);

        $data = \DateTime::createFromFormat('Y-m-d', $dados['data']);
        $data->setTime(0, 0, 0);

        $entity->data               = $data->format('Y-m-d');
        $entity->qtde               = (int) $dados['qtde'];
        $entity->total              = (float) $dados['total'];
        $entity->condominio_id      = $dados['condominio_id'];
        $entity->categoria_id       = $dados['categoria_id'];
        $entity->usuario_id         = $dados['usuario_id'];
        $entity->descricao          = mb_strtoupper($dados['descricao']);
        $entity->despesa_parent_id  = $dados['despesa_parent_id'];

        //dd($entity);

        $entity->save();

        return response()->json(['error' => false]);
    }

    /**
     * @param array $dados
     */
    protected function cadastrarDespesaMensal(array $dados)
    {
        $iniciar    = $dados['mensal']['iniciar'];
        $fim        = $dados['mensal']['de'];
        $descricao  = $dados['descricao'];

        for($i = $iniciar; $i <= $fim; $i++) {
            $dados['descricao']         =  "{$descricao} {$i}/{$fim}";
            $despesaCadastrada          = $this->cadastrarDespesa($dados);
            $dados['despesa_parent_id'] = $despesaCadastrada->id;

            /*
             * @var \DateTime $data
             */
            $data = clone $dados['data'];
            $data->setTime(0, 0, 0);
            $data->modify('+1 month');
            $dados['data'] = $data;
        }
    }

    /**
     * @param array $dados
     */
    protected function cadastrarDespesaAvancado(array $dados)
    {
        $nOcorrencias   = $dados['avancado']['numero_ocorrencias'];
        $periodo        = $dados['avancado']['periodo'];
        $repetir        = $dados['avancado']['repetir_cada'];
        $descricao      = $dados['descricao'];

        for($i = 1; $i <= $nOcorrencias; $i++) {
            $dados['descricao']         = "{$descricao} {$i}/{$nOcorrencias}";
            $despesaCadastrada          = $this->cadastrarDespesa($dados);
            $dados['despesa_parent_id'] = $despesaCadastrada->id;

            /*
             * @var \DateTime $data
             */
            $data = clone $dados['data'];
            $data->setTime(0, 0, 0);
            $data->modify("+{$repetir} {$this->periodo[$periodo]}");
            $dados['data'] = $data;
        }
    }

    /**
     * @param array $dados
     */
    protected function cadastrarDespesa(array $dados)
    {
        $d = new Despesa();
        $d->fill($dados);

        //dd($d);

        $d->save();
        return $d;
    }

    /**
     * @param $id
     * @return \Illuminate\Http\JsonResponse
     * @throws \Exception
     */
    public function delete($id)
    {
        /**
         * @var Despesa $despesa
         */
        $entity  = (new \App\Models\Despesa)->find($id);
        $entity->delete();

        return response()->json(['error' => false]);
    }

    /**
     * @param $id
     * @return \Illuminate\Http\JsonResponse
     * @throws \Exception
     */
    public function deleteEmMassa(Request $request)
    {
        try {
            $dados = $request->all();


            if (!array_key_exists('despesas', $dados) || empty($dados['despesas']))
                throw new \Exception('Falta parâmetro [despesas]');

                foreach ($dados['despesas'] as $id) {
                    /**
                     * @var Despesa $despesa
                     */
                    $entity = (new \App\Models\Despesa)->find((int) $id);

                    if (!$entity)
                        throw new \Exception("Despesa não encontrada para o id {$id}");

                    $entity->delete();
                }
            return response()->json(['error' => false]);
        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()]);
        }
    }

    public function exportar(Request $request)
    {
        $filtros = $request->all();
        $headers = ['Data', 'Descrição', 'Categoria', 'Qtde', 'Total', 'Condomínio'];
        $dados = Despesa::exportar($filtros, $this->condominiosUsuario);
        $caminho = 'arquivos/excel';
        $filename = 'RelatorioDespesa';
        $formato = 'xlsx';


        \Excel::create($filename, function($excel) use ($dados, $headers) {
            $excel->setTitle('Despesas');

            $excel->sheet('Despesas', function($sheet) use ($dados, $headers) {
                $sheet->setOrientation('landscape');

                $sheet->row(1, $headers);
                $sheet->row(1, function($row) {
                    $row->setBackground('#E7E9EC')
                        ->setFontWeight('bold');
                });

                $linha = 2;

                foreach ($dados as $d) {
                    $dataDespesa = new \DateTime($d['data_despesa']);
                    $dataDespesa->setTime(0, 0, 0);

                    $sheet->row($linha, [
                        $dataDespesa->format('d/m/Y'),
                        $d['descricao'],
                        $d['categoria'],
                        $d['qtde'],
                        number_format((float) $d['total'], 2, ',', ''),
                        $d['condominio']
                    ]);

                    $linha++;
                }

                $valorTotal = array_sum(array_column($dados,'total'));
                $sheet->row($linha, [
                    '',
                    '',
                    '',
                    'Total',
                    number_format((float) $valorTotal, 2, ',', ''),
                    ''
                ]);

                $sheet->row($linha, function($row) {
                    $row->setBackground('#E7E9EC');
                });

                $sheet->cell("D{$linha}:E{$linha}", function($cells) {
                    $cells->setFontWeight('bold');

                });
            });

        })->store($formato, $caminho);

        return response()->json(['error' => false, 'arquivo' => "{$caminho}/{$filename}.{$formato}"]);
    }
}