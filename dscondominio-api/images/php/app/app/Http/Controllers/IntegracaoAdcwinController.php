<?php

namespace App\Http\Controllers;

use App\Models\Arquivo;
use App\Models\BaseModel;
use App\Models\Boleto;
use App\Models\Condominio;
use App\Models\Documento;
use App\Models\TipoDocumento;
use App\Models\Usuario;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\DB;

class IntegracaoAdcwinController extends Controller
{
    const TIPOS_ARQUIVOS = [
        'APPCDM'        => 'condominios',
        'ARQBOL'        => 'boletos',
        'APPPRO'        => 'usuarios',
        'EXTRDIARIO'    => 'extratoDiario'
    ];

    /**
     * CondominiosController constructor.
     */
    public function __construct()
    {
        //$this->middleware('auth');

        parent::__construct();
    }

    /**
     * @return \Illuminate\Http\JsonResponse
     */
    public function integrar(Request $request)
    {
        $this->validate($request, [
            'arquivo' => 'required',
        ]);
        /**
         * $var Illuminate\Http\UploadedFile $upload
         */
        $upload = $request->file('arquivo');

        $nomeArquivo = str_replace(".{$upload->getClientOriginalExtension()}", "", $upload->getClientOriginalName());

        try {
            // Arquivo ZIP que contêm os boletos em pdf
            if (strtolower($upload->getClientOriginalExtension()) === 'zip' && strpos($nomeArquivo, 'BOL') !== false) {
                $this->processarZipBoletos($upload);
                return response()->json("Arquivo {$upload->getClientOriginalName()} processado com sucesso.");
            }

            if (!array_key_exists($nomeArquivo, self::TIPOS_ARQUIVOS)) {
                throw new \Exception("Arquivo {$upload->getClientOriginalName()} não reconhecido.");
            }

            $method = self::TIPOS_ARQUIVOS[$nomeArquivo];

            if (!method_exists($this, $method)) {
                throw new \Exception("Método não implementado.");
            }

            $this->{$method}($request);

        } catch (\Exception $e) {
            return response()->json($e->getMessage(), 500);
        }

        return response()->json("Arquivo {$upload->getClientOriginalName()} processado com sucesso.");
    }

    /**
     * @param Request $request
     * @return false|resource
     */
    public function openFile(Request $request)
    {
        $arquivo = $request->file('arquivo');

        return fopen($arquivo->getPathname(), 'r');
    }

    public function condominios(Request $request)
    {
        $fp = $this->openFile($request);

        while ($line = utf8_encode(fgets($fp))) {
            $acao = strtoupper(substr($line, 0, 1));

            $condominio = [
                'codigo_erp'    => substr($line, 1, 3),
                'nome'          => trim(substr($line, 4, 30)),
                'razao'         => trim(substr($line, (strlen($line)-176), 59)),
                'cnpj'          => trim(substr($line, (strlen($line)-114), 18)),
                'endereco'      => trim(substr($line, (strlen($line)-95), 51)),
                'cidade'        => trim(substr($line, (strlen($line)-44), 31)),
                'uf'            => trim(substr($line, (strlen($line)-13), 2)),
                'cep'           => substr($line, (strlen($line)-11), 9),
            ];
            /**
             * @var Condominio $entity
             */
            $entity = Condominio::where('codigo_erp', $condominio['codigo_erp'])->first();

            if (in_array($acao, ['E', 'A']) && !$entity) {
                throw new \Exception("Condomínio '{$condominio['codigo_erp']}' não existente.");
            }

            if ($acao === 'E') {
                $entity->delete();
                continue;
            }

            if ($acao === 'I' && !$entity) {
                $entity = new Condominio();
            }

            $entity->nome       = $condominio['nome'];
            $entity->cnpj       = str_replace(['.', '/', '-'], '', $condominio['cnpj']);
            $entity->cep        = str_replace('-', '', $condominio['cep']);
            $entity->endereco   = $condominio['endereco'];
            $entity->cidade     = $condominio['cidade'];
            $entity->uf         = $condominio['uf'];
            $entity->empresa_id = Usuario::getUsuarioEmpresaByToken($this->authorizationKey);
            $entity->codigo_erp = $condominio['codigo_erp'];
            $entity->save();
        }

        return true;
    }

    public function boletos(Request $request)
    {
        try {
            $agora = new \DateTime();

            $boletos = $request->file('boletos');
            $txt = $request->file('txt');

            if(is_null($txt)) {
                throw new \Exception('Arquivo TXT não enviado');
            }

            $arquivos = [
                $txt->getClientOriginalName()
            ];

            // Se foi enviado o arquivo de boleto
            if(!is_null($boletos)) {
                $this->processarZipBoletos($boletos);
                $arquivos[] = $boletos->getClientOriginalName();
            }

            $condominio = null;
            $dados = [];

            $lines = BaseModel::readFileTxt($txt);

            foreach ($lines as $line) {
                $line = utf8_encode($line);

                if(empty(trim($line)))
                    continue;

                $acao = strtoupper(substr($line, 0, 1));
                $codCondominio = (int) substr($line, 1, 3);

                switch ($acao) {
                    // Exclusão = pago
                    case 'E':
                        $pago = substr($line, 39, 1);

                        $dados[$codCondominio]['exclusao'][] = [
                            //'bloco' => substr($line, 4, 2),
                            'bloco' => null,
                            'unidade' => substr($line, 4, 5),
                            'pago' => ($pago === 'S'),
                            'valor' => (float) (substr($line, 24, 13) . '.' . substr($line, 37, 2)),
                            'vencimento' => substr($line, 14, 10),
                            'recibo' => substr($line, 9, 5),
                            'dtPgto' => substr($line, 40, 10),
                            'descricao' => trim(substr($line, 125, 60))
                        ];
                        break;

                    // inclusão
                    default:
                        $pago = substr($line, 39, 1);

                        $dados[$codCondominio]['inclusao'][] = [
                            //'bloco' => substr($line, 4, 2),
                            'bloco' => null,
                            'unidade' => substr($line, 4, 5),
                            'pago' => ($pago === 'S'),
                            'recibo' => substr($line, 9, 5),
                            'vencimento' => substr($line, 14, 10),
                            'valor' => (substr($line, 24, 13) . '.' . substr($line, 37, 2)),
                            'arquivo' => substr($line, 50, 28),
                            'linhaDigitavel' => substr($line, 78, 47),
                            'descricao' => trim(substr($line, 125, 60))
                        ];

                        break;
                }
            }

            foreach ($dados as $codCondominio => $d) {
                    $condominio = DB::table('condominios')
                        ->where('codigo_erp', $codCondominio)
                        ->whereNull('deleted_at')
                        ->select('id', 'codigo_erp', 'config')
                        ->first();

                    /**
                     * Se por acaso vier um condomínio no TXT que já tenha sido excluído aqui
                     * vamos seguir em frente
                     */
                    if(!$condominio) {
                        continue;
                    }

                    $enviarEmailBoleto = false;
                    if (isset($condominio->config)) {
                        $config = json_decode($condominio->config, true);
                        if(!is_null($config)) {
                            $enviarEmailBoleto = array_key_exists('boletosEnviarEmail', $config) && $config['boletosEnviarEmail'] === true;
                        }
                    }

                    $caminho = 'arquivos/boletos/'.md5($condominio->id);

                if(array_key_exists('inclusao', $d)) {
                    foreach ($d['inclusao'] as $boleto) {
                        $entity = Boleto::where('numero_recibo', $boleto['recibo'])
                            ->where('condominio_id', $condominio->id)
                            ->first();

                        /**
                         * Se não achou, vamos criar
                         */
                        if (!$entity) {
                            $entity = new Boleto();
                            /**
                             * Se o condominio estiver configurado para mandar email de boleto,
                             * vamos setar o valor para 0, ou seja, será marcado para envio de
                             * email.
                             *
                             * Caso contrário, marcaremos como 1 e o sistema não enviará o email.
                             */
                            $entity->email_enviado      = ($enviarEmailBoleto) ? 0 : 1;
                            $entity->email_baixa_enviado = 1;
                            $entity->status = Boleto::STATUS_EM_ABERTO;
                        }

                        $dataVencimento = \DateTime::createFromFormat('d/m/Y', $boleto['vencimento']);
                        $dataVencimento->setTime(0, 0, 0);

                        $entity->condominio_id      = $condominio->id;
                        $entity->bloco              = $boleto['bloco'];
                        $entity->unidade            = $boleto['unidade'];
                        $entity->numero_recibo      = $boleto['recibo'];
                        $entity->data_vencimento    = $dataVencimento;
                        $entity->referencia         = $dataVencimento;
                        $entity->data_envio         = new \DateTime();
                        $entity->descricao          = $boleto['descricao'];
                        $entity->valor              = (string) $boleto['valor'];
                        $entity->arquivo            = $boleto['arquivo'];
                        $entity->linha_digitavel    = $boleto['linhaDigitavel'];

                        if ($boleto['pago']) {
                            $entity->status = Boleto::STATUS_PAGO;
                        }

                        $entity->save();
                    }
                }

                if(array_key_exists('exclusao', $d)) {
                    foreach ($d['exclusao'] as $boleto) {

                        $dataVencimento = \DateTime::createFromFormat('d/m/Y', $boleto['vencimento']);
                        $dataVencimento->setTime(0, 0, 0);

                        $entity = DB::table('boletos')
                            ->where('numero_recibo', $boleto['recibo'])
                            ->where('condominio_id', $condominio->id)
                            ->select('id', 'arquivo', 'status')
                            ->first();

                        // Se achou boleto e já consta como pago, não faz nada
                        if ($entity && $entity->status === BOLETO::STATUS_PAGO) {
                            continue;
                        }

                        // Se nao achou o boleto, vamos criar um fake para setar como pago
                        if(!$entity) {
                            $entity = new Boleto();
                            $entity->condominio_id      = $condominio->id;
                            $entity->bloco              = $boleto['bloco'];
                            $entity->unidade            = $boleto['unidade'];
                            $entity->numero_recibo      = $boleto['recibo'];
                            $entity->valor              = $boleto['valor'];
                            $entity->data_vencimento    = $dataVencimento;
                            $entity->data_envio         = new \DateTime();
                            $entity->descricao          = $boleto['descricao'];
                            $entity->referencia         = $dataVencimento;
                            $entity->email_enviado      = 1;
                            $entity->email_baixa_enviado= 1;
                            $entity->arquivo            = md5("FAKE-{$boleto['bloco']}-{$boleto['unidade']}-{$boleto['recibo']}-{$agora->getTimestamp()}");
                            $entity->save();
                        }

                        $dtPgto = \DateTime::createFromFormat('d/m/Y', $boleto['dtPgto']);
                        $dtPgto->setTime(0, 0, 0);

                        if (File::isFile($caminho . '/' . $entity->arquivo)) {
                            File::delete($caminho . '/' . $entity->arquivo);
                        }

                        DB::table('boletos')
                            ->where('numero_recibo', $boleto['recibo'])
                            ->where('condominio_id', $condominio->id)
                            ->update([
                                'status' => 'pago',
                                'data_pagamento' => $dtPgto,
                                'updated_at' => new \DateTime()
                            ]);
                    }
                }
            }

            return response()->json([
                'msg' => "[{$agora->format('d/m/Y H:i:s')}] Boletos processados com sucesso.",
                'arquivos' => $arquivos
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'msg' => "Line {$e->getLine()} File {$e->getFile()} Message: {$e->getMessage()}"
            ], 500);
        }
    }

    public function extratoDiario(Request $request)
    {
        try {
            $agora = new \DateTime();
            /**
             * $var Illuminate\Http\UploadedFile $txt
             */
            $txt = $request->file('txt');
            $arquivo = $txt->getClientOriginalName();
            $tituloDocumento = null;

            foreach (BaseModel::readFileTxt($txt) as $i => $line) {
                if ($i === 0) {
                    $tituloDocumento = trim(utf8_encode($line));
                }

                continue;
            }

            $codCondominio = substr($arquivo, 4, 3);

            $condominio = Condominio::where('codigo_erp', (int) $codCondominio)->select('id')->first();
            $tipoDocumento = TipoDocumento::where('slug', 'extrato_diario')->select('id')->first();

            // Buscar documento
            $documento = Documento::where('titulo', $tituloDocumento)
                ->where('condominio_id', $condominio->id)
                ->first();

            // Se o doc não existir
            if (!$documento) {
                $arquivoEntity = Arquivo::upload($txt, $condominio->id, false);

                $doc = new Documento();
                $doc->titulo = $tituloDocumento;
                $doc->email_enviado = 1;
                $doc->tipo_id = $tipoDocumento->id;
                $doc->condominio_id = $condominio->id;
                $doc->arquivo_id = $arquivoEntity->id;
                $doc->save();
            }

            $agora = new \DateTime();

            if ($documento) {
                $arquivoEntity = Arquivo::find($documento->arquivo_id);
                $caminho = 'arquivos/documentos/'.md5($condominio->id) . DIRECTORY_SEPARATOR;
                $txt->move($caminho, $arquivoEntity->arquivo);
            }

            return response()->json([
                'msg' => "[{$agora->format('d/m/Y H:i:s')}] Extrato diário {$txt->getClientOriginalName()} processados com sucesso.",
                'arquivos' => [
                    $txt->getClientOriginalName(),
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'msg' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Importaçao de balancetes
     *
     * Nome do arquivo: <codigo condominio>-DAN.TXT
     * Exemplo: 0001-DAN.TXT
     *
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function balancete(Request $request)
    {
        try {
            Carbon::setLocale('pt_BR');
            $agora = new \DateTime();
            /**
             * $var Illuminate\Http\UploadedFile $txt
             */
            $txt = $request->file('txt');
            $arquivo = $txt->getClientOriginalName();
            $tituloDocumento = 'Balancete - ';

            foreach (BaseModel::readFileTxt($txt) as $i => $line) {
                if ($i === 2) {
                    $referencia = trim(utf8_encode($line));
                    $referencia = substr($referencia, 6, 10);
                    $referencia = Carbon::createFromFormat('d/m/Y', $referencia);
                    $tituloDocumento .= $this->traduzirMeses(ucfirst($referencia->formatLocalized('%B'))) . '/' . $referencia->formatLocalized('%Y');
                }
                continue;
            }

            /**
             * Para arquivo com nome BAL-<codigo condominio>.TXT
             * $codCondominio = substr($arquivo, 4, 3);
             */
            $codCondominio = substr($arquivo, 0, 4);

            $condominio = Condominio::where('codigo_erp', (int) $codCondominio)->select('id', 'codigo_erp')->first();
            $tipoDocumento = TipoDocumento::where('slug', 'balancete')->select('id')->first();

            $caminho = 'arquivos/documentos/'.md5($condominio->id) . DIRECTORY_SEPARATOR;

            // Buscar documento
            $documento = Documento::where('titulo', $tituloDocumento)
                ->where('condominio_id', $condominio->id)
                ->where('tipo_id', $tipoDocumento->id)
                ->first();

            $nomeArquivo = "BAL-{$condominio->codigo_erp}-{$referencia->format('m-Y')}";

            // Se o doc não existir
            if (!$documento) {
                $arquivoEntity = Arquivo::upload(
                    $txt,
                    $condominio->id,
                    true,
                    $nomeArquivo
                );

                $documento = new Documento();
                $documento->titulo = $tituloDocumento;
                $documento->tipo_id = $tipoDocumento->id;
                $documento->condominio_id = $condominio->id;
                $documento->arquivo_id = $arquivoEntity->id;

                if($referencia->format('m/Y') !== $agora->format('m/Y')) {
                    $documento->created_at = $referencia;
                }
            }

            $documento->updated_at = new \DateTime();

            $documento->save();

            $arquivoEntity = $documento->arquivo;

            // Agora iremos converter o .txt em .pdf, independente de o arquivo existia previamente ou nao
            $content = utf8_encode(file_get_contents($txt->getPathname()));
            $pdf = \PDF::loadView('documentos.txtToPdf', ['content' => $content]);
            $pdf->save("{$caminho}{$nomeArquivo}.pdf");

            // Caso exista um arquivo TXT no disco, iremos exclui-lo
            if(strtolower($arquivoEntity->extensao) === 'txt' && file_exists("{$caminho}{$arquivoEntity->arquivo}")) {
                unlink("{$caminho}{$arquivoEntity->arquivo}");
            }

            $arquivoEntity->hash = $nomeArquivo;
            $arquivoEntity->arquivo = "{$arquivoEntity->hash}.pdf";
            $arquivoEntity->extensao = "pdf";
            $arquivoEntity->save();

            return response()->json([
                'msg' => "[{$agora->format('d/m/Y H:i:s')}] Balancete {$txt->getClientOriginalName()} processado com sucesso.",
                'arquivos' => [
                    $txt->getClientOriginalName(),
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'msg' => $e->getMessage()
            ], 500);
        }
    }

    public function processarZipBoletos(\Illuminate\Http\UploadedFile $arquivo)
    {
        if(!File::exists($arquivo->getPathname())) {
            return false;
        }

        $zip = new \ZipArchive();

        $condominioCodigo = null;

        if ($zip->open($arquivo->getPathname()) === true) {
            $zip->extractTo('arquivos/boletos/');

            $iterator = new \GlobIterator('arquivos/boletos/*.PDF', \FilesystemIterator::KEY_AS_FILENAME);
            foreach ($iterator as $b) {
                $cod = substr($b->getFilename(), 0, 3);
                if ($condominioCodigo !== $cod) {
                    $condominioCodigo = $cod;
                    $condominio = Condominio::where('codigo_erp', (int)$condominioCodigo)->select('id')->first();
                }

                // Condominio buscado não foi encontrado
                if(!$condominio) {
                    continue;
                }

                $caminho = 'arquivos/boletos/'.md5($condominio->id);

                if(!File::isDirectory($caminho)) {
                    File::makeDirectory($caminho);
                }

                File::move($b->getPathname(), $caminho.'/'.$b->getFilename());
            }
        }

        return true;
    }

    protected function traduzirMeses($month)
    {
        switch($month)
        {
            case "January": $month = "Janeiro"; break;
            case "February": $month = "Fevereiro"; break;
            case "March": $month = "Março"; break;
            case "April": $month = "Abril"; break;
            case "May": $month = "Maio"; break;
            case "June": $month = "Junho"; break;
            case "July": $month = "Julho"; break;
            case "August": $month = "Agosto"; break;
            case "September": $month = "Setembro"; break;
            case "October": $month = "Outubro"; break;
            case "November": $month = "Novembro"; break;
            case "December": $month = "Dezembro"; break;
            default: $month = "Unknown"; break;
        }
        return $month;
    }

}
